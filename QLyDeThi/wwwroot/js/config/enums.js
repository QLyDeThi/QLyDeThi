/* config/enums.js - các giá trị cố định của hệ thống (khớp giá trị lưu trong CSDL) và nhãn tiếng Việt */

/* Trạng thái đề thi: Draft -> Pending -> Approved | Rejected (Rejected sửa xong gửi lại thành Pending) */
export const STATUS = {
  Draft:    { label: 'Bản nháp',   css: 'draft',    color: '#38bdf8' },
  Pending:  { label: 'Chờ duyệt',  css: 'pending',  color: '#fbbf24' },
  Approved: { label: 'Đã duyệt',   css: 'approved', color: '#4ade80' },
  Rejected: { label: 'Bị từ chối', css: 'rejected', color: '#fb7185' }
};

/* Độ khó câu hỏi: 1 đến 3 */
export const DIFFICULTY = {
  1: { label: 'Dễ',         css: 'easy',   color: '#22c55e' },
  2: { label: 'Trung bình', css: 'medium', color: '#f59e0b' },
  3: { label: 'Khó',        css: 'hard',   color: '#ef4444' }
};

export const QUESTION_TYPE = { MultipleChoice: 'Trắc nghiệm', Essay: 'Tự luận' };

export const CREATE_MODE = { Manual: 'Thủ công', Random: 'Ngẫu nhiên' };
