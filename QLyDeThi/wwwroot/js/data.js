/* data.js - dữ liệu mẫu. Khi có API, thay bằng fetch('/api/...') rồi gán vào DB. */
const DB = {
  users: [
    { id: 1, username: 'admin',    fullName: 'Nguyễn Quản Trị', role: 'admin',    active: true },
    { id: 2, username: 'gv.lan',   fullName: 'Trần Thị Lan',    role: 'teacher',  active: true },
    { id: 3, username: 'gv.hung',  fullName: 'Lê Văn Hùng',     role: 'teacher',  active: true },
    { id: 4, username: 'tbm.minh', fullName: 'Phạm Quốc Minh',  role: 'approver', active: true },
    { id: 5, username: 'kt.thao',  fullName: 'Võ Thanh Thảo',   role: 'examiner', active: true },
    { id: 6, username: 'gv.nam',   fullName: 'Đỗ Hoài Nam',     role: 'teacher',  active: false },
    { id: 7, username: 'gv.mai',   fullName: 'Ngô Thị Mai',     role: 'teacher',  active: true },
    { id: 8, username: 'kt.long',  fullName: 'Bùi Hải Long',    role: 'examiner', active: true }
  ],
  subjects: [
    { id: 1, code: 'CS101', name: 'Lập trình Java',     active: true },
    { id: 2, code: 'CS102', name: 'Lập trình C#',       active: true },
    { id: 3, code: 'CS201', name: 'Cơ sở dữ liệu',      active: true },
    { id: 4, code: 'CS301', name: 'Lập trình Web',      active: true },
    { id: 5, code: 'CS202', name: 'Hướng đối tượng',    active: true },
    { id: 6, code: 'CS302', name: 'Mạng máy tính',      active: false }
  ],
  assign: { 2: [1, 3, 5], 3: [2, 4], 4: [1, 2, 3, 4, 5], 6: [1], 7: [3] },
  chapters: [],
  questions: [],
  exams: [
    { id: 'DT001', name: 'Giữa kỳ Java',           subjectId: 1, by: 2, q: 30, min: 60, status: 'pending',  sent: '21/11/2026', reason: '' },
    { id: 'DT002', name: 'Cuối kỳ CSDL',           subjectId: 3, by: 2, q: 40, min: 90, status: 'approved', sent: '18/11/2026', reason: '', reviewer: 'Phạm Quốc Minh' },
    { id: 'DT003', name: 'Kiểm tra chương 1 C#',   subjectId: 2, by: 3, q: 15, min: 30, status: 'rejected', sent: '17/11/2026', reason: 'Câu 4 và câu 9 trùng nội dung, cần thay một câu.', reviewer: 'Phạm Quốc Minh' },
    { id: 'DT004', name: 'Giữa kỳ Lập trình Web',  subjectId: 4, by: 3, q: 25, min: 60, status: 'pending',  sent: '20/11/2026', reason: '' },
    { id: 'DT005', name: 'Cuối kỳ Hướng đối tượng',subjectId: 5, by: 2, q: 40, min: 90, status: 'approved', sent: '15/11/2026', reason: '', reviewer: 'Phạm Quốc Minh' },
    { id: 'DT006', name: 'Kiểm tra 15 phút SQL',   subjectId: 3, by: 2, q: 10, min: 15, status: 'draft',    sent: '',           reason: '' },
    { id: 'DT007', name: 'Giữa kỳ C#',             subjectId: 2, by: 3, q: 30, min: 60, status: 'pending',  sent: '21/11/2026', reason: '' },
    { id: 'DT008', name: 'Kiểm tra OOP chương 2',  subjectId: 5, by: 2, q: 20, min: 45, status: 'rejected', sent: '16/11/2026', reason: 'Đáp án câu 12 chưa chính xác, kiểm tra lại.', reviewer: 'Phạm Quốc Minh' },
    { id: 'DT009', name: 'Cuối kỳ Java - Đề B',    subjectId: 1, by: 2, q: 40, min: 90, status: 'approved', sent: '12/11/2026', reason: '', reviewer: 'Phạm Quốc Minh' }
  ],
  logs: [
    { ico: '🔓', c: 'ok',   text: '<b>Nguyễn Quản Trị</b> mở khóa tài khoản <b>gv.mai</b>',          time: '10 phút trước' },
    { ico: '🔗', c: 'pri',  text: '<b>Nguyễn Quản Trị</b> phân công môn CSDL cho <b>gv.mai</b>',     time: '25 phút trước' },
    { ico: '＋', c: 'info', text: '<b>Nguyễn Quản Trị</b> tạo tài khoản <b>kt.long</b>',             time: '2 giờ trước' },
    { ico: '🔒', c: 'bad',  text: '<b>Nguyễn Quản Trị</b> khóa tài khoản <b>gv.nam</b>',             time: 'Hôm qua' },
    { ico: '📚', c: 'warn', text: '<b>Nguyễn Quản Trị</b> khóa môn học <b>Mạng máy tính</b>',        time: 'Hôm qua' }
  ],
  exports: [
    { exam: 'Cuối kỳ Java - Đề B', fmt: 'PDF',  codes: 4, by: 'Võ Thanh Thảo', time: 'Hôm qua' },
    { exam: 'Cuối kỳ CSDL',        fmt: 'Word', codes: 2, by: 'Bùi Hải Long',  time: '2 ngày trước' }
  ],
  weekReviews: [3, 5, 2, 6, 4, 7, 3]
};

(function seed() {
  const names = ['Giới thiệu', 'Cú pháp cơ bản', 'Nâng cao'];
  let cid = 1;
  DB.subjects.forEach(s => names.forEach((n, i) => DB.chapters.push({ id: cid++, subjectId: s.id, name: 'Chương ' + (i + 1) + ': ' + n })));
  const contents = [
    'Phân biệt lớp và đối tượng.', 'Từ khóa nào dùng để kế thừa?', 'Đa hình lúc chạy được thực hiện bằng cơ chế nào?',
    'Khóa chính khác khóa ngoại ở điểm nào?', 'Câu lệnh nào lấy dữ liệu từ bảng?', 'Thẻ nào định nghĩa tiêu đề lớn nhất?',
    'Thuộc tính CSS nào đổi màu chữ?', 'Từ khóa khai báo hằng là gì?', 'Trình bày nguyên lý đóng gói.', 'JOIN nào giữ mọi dòng bảng trái?'
  ];
  const diffs = ['easy', 'medium', 'hard'];
  let id = 1;
  DB.subjects.forEach(s => {
    const chs = DB.chapters.filter(c => c.subjectId === s.id);
    for (let i = 0; i < 24; i++) {
      DB.questions.push({
        id: id++, subjectId: s.id, chapterId: chs[i % 3].id, type: i % 4 === 3 ? 'essay' : 'mcq',
        difficulty: diffs[(i + s.id) % 3], content: contents[(i + s.id) % contents.length]
      });
    }
  });
})();
