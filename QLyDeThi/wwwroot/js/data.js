/* Dữ liệu mẫu để chạy giao diện. Khi có API, thay bằng fetch trong api.js. */
const DB = {
    roles: { admin: 'Admin', teacher: 'Giáo viên', approver: 'Trưởng bộ môn', examiner: 'Bộ khảo thí' },
    users: [
        { id: 1, username: 'admin', fullName: 'Nguyễn Quản Trị', role: 'admin', active: true },
        { id: 2, username: 'gv.lan', fullName: 'Trần Thị Lan', role: 'teacher', active: true },
        { id: 3, username: 'gv.hung', fullName: 'Lê Văn Hùng', role: 'teacher', active: true },
        { id: 4, username: 'tbm.minh', fullName: 'Phạm Quốc Minh', role: 'approver', active: true },
        { id: 5, username: 'kt.thao', fullName: 'Võ Thanh Thảo', role: 'examiner', active: true },
        { id: 6, username: 'gv.nam', fullName: 'Đỗ Hoài Nam', role: 'teacher', active: false }
    ],
    subjects: [
        { id: 1, code: 'CS101', name: 'Lập trình hướng đối tượng', active: true },
        { id: 2, code: 'CS201', name: 'Cơ sở dữ liệu', active: true },
        { id: 3, code: 'CS301', name: 'Lập trình Web', active: true }
    ],
    assignments: { 2: [1, 2], 3: [3], 4: [1, 2, 3], 6: [1] },
    chapters: [
        { id: 1, subjectId: 1, name: 'Chương 1: Lớp và đối tượng' },
        { id: 2, subjectId: 1, name: 'Chương 2: Kế thừa' },
        { id: 3, subjectId: 1, name: 'Chương 3: Đa hình' },
        { id: 4, subjectId: 2, name: 'Chương 1: Mô hình quan hệ' },
        { id: 5, subjectId: 2, name: 'Chương 2: SQL cơ bản' },
        { id: 6, subjectId: 3, name: 'Chương 1: HTML & CSS' },
        { id: 7, subjectId: 3, name: 'Chương 2: JavaScript' }
    ],
    questions: [],
    exams: [
        { id: 1, title: 'Giữa kỳ OOP - Đề 1', subjectId: 1, creator: 2, status: 'approved', minutes: 60, total: 20, points: 10, sentAt: '12/11/2026', reviewer: 'Phạm Quốc Minh', reason: '' },
        { id: 2, title: 'Cuối kỳ OOP - Đề A', subjectId: 1, creator: 2, status: 'pending', minutes: 90, total: 30, points: 10, sentAt: '19/11/2026', reason: '' },
        { id: 3, title: 'Kiểm tra SQL 15 phút', subjectId: 2, creator: 2, status: 'rejected', minutes: 15, total: 10, points: 10, sentAt: '15/11/2026', reason: 'Câu 4 và câu 7 trùng nội dung, cần thay một câu.' },
        { id: 4, title: 'Giữa kỳ Web', subjectId: 3, creator: 3, status: 'draft', minutes: 45, total: 15, points: 10, sentAt: '', reason: '' },
        { id: 5, title: 'Cuối kỳ CSDL - Đề B', subjectId: 2, creator: 2, status: 'approved', minutes: 90, total: 40, points: 10, sentAt: '10/11/2026', reviewer: 'Phạm Quốc Minh', reason: '' },
        { id: 6, title: 'Giữa kỳ Web - Đề 2', subjectId: 3, creator: 3, status: 'pending', minutes: 60, total: 25, points: 10, sentAt: '20/11/2026', reason: '' }
    ]
};

(function seedQuestions() {
    const texts = [
        'Phân biệt lớp và đối tượng trong OOP.', 'Từ khóa nào dùng để khai báo kế thừa?', 'Đa hình lúc chạy (runtime) được thực hiện bằng cơ chế nào?',
        'Khóa chính khác khóa ngoại ở điểm nào?', 'Câu lệnh nào dùng để lấy dữ liệu từ bảng?', 'Thẻ nào định nghĩa tiêu đề lớn nhất trong HTML?',
        'Thuộc tính CSS nào đổi màu chữ?', 'Từ khóa khai báo hằng trong JavaScript là gì?', 'Trình bày nguyên lý đóng gói (encapsulation).',
        'JOIN nào trả về mọi dòng của bảng bên trái?'
    ];
    const diffs = ['easy', 'medium', 'hard'];
    let id = 1;
    for (let i = 0; i < 36; i++) {
        const ch = DB.chapters[i % DB.chapters.length];
        const type = i % 4 === 3 ? 'essay' : 'mcq';
        DB.questions.push({
            id: id++, subjectId: ch.subjectId, chapterId: ch.id, type, difficulty: diffs[i % 3],
            content: texts[i % texts.length],
            options: type === 'mcq' ? ['Phương án A', 'Phương án B', 'Phương án C', 'Phương án D'] : [],
            correct: type === 'mcq' ? i % 4 : null,
            model: type === 'essay' ? 'Đáp án mẫu: nêu định nghĩa, ví dụ minh họa và so sánh.' : ''
        });
    }
})();
