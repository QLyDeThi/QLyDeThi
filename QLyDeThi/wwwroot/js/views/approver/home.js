/* views/approver/home.js - TỔNG QUAN của Trưởng bộ môn.
   API dùng: GET /api/PhanCongMonHoc/cua-toi (môn phụ trách), GET /api/Dethi (đề thuộc các môn mình phụ trách), GET /api/MonHoc (tên môn)
   Đề nháp là việc riêng của giáo viên nên trang này bỏ qua đề Draft, chỉ tính Pending, Approved, Rejected. */
import { S } from '../../core/state.js';
import { ph } from '../../core/dom.js';
import { newestFirst } from '../../core/format.js';
import { STATUS } from '../../config/enums.js';
import { assignApi } from '../../api/assign.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { hero } from '../../components/hero.js';
import { statsRow } from '../../components/stat-card.js';
import { panel, empty } from '../../components/panel.js';
import { stackedBars, legend } from '../../components/charts.js';
import { queueItem } from '../../components/exam-items.js';
import { meterCard } from '../../components/side-card.js';
import { subjectList } from '../../components/subject-list.js';

const SEGS = ['Pending', 'Approved', 'Rejected'].map(key => ({ key, label: STATUS[key].label, color: STATUS[key].color }));

let D = null;

export async function load() {
  const [mine, all, subjects] = await Promise.all([assignApi.mine(), examsApi.list(), subjectsApi.list()]);

  const exams = all.filter(e => e.trangThai !== 'Draft');
  const nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
  const subjectName = id => nameOf[id] || 'Môn #' + id;
  const inStatus = st => exams.filter(e => e.trangThai === st);
  const pending = [...inStatus('Pending')].sort((a, b) => new Date(a.ngayTao) - new Date(b.ngayTao));   // cũ nhất trước
  const handled = inStatus('Approved').length + inStatus('Rejected').length;

  D = { mine, exams, subjectName, inStatus, pending };

  S.badges = { pending: pending.length };
  S.notifications = pending.length ? [{ ico: ph('hourglass-medium'), c: 'warn', title: `${pending.length} đề đang chờ duyệt`, sub: 'Cần xem xét' }] : [];
  S.sideCard = exams.length ? meterCard('Tiến độ duyệt', handled, exams.length, `Còn ${pending.length} đề chờ duyệt`) : '';
}

export function render() {
  const { mine, exams, subjectName, inStatus, pending } = D;
  const approved = inStatus('Approved'), rejected = inStatus('Rejected');
  const first = pending[0];

  const top = hero({
    chip: `${ph('check-circle')} Trưởng bộ môn`, mark: 'Duyệt đề', h1: ' đảm bảo chất lượng trước kỳ thi',
    sub: pending.length ? `Có <b>${pending.length} đề</b> đang chờ bạn xem xét.` : 'Hiện không có đề nào chờ duyệt.',
    actions: [{ label: `Duyệt ngay ${ph('arrow-right')}`, go: 'pending' }, { label: 'Lịch sử duyệt', go: 'history' }],
    stats: [[pending.length, 'chờ duyệt'], [approved.length, 'đã duyệt'], [rejected.length, 'từ chối']],
    cap: ph('check-circle'), tags: ['Chờ duyệt', 'Kiểm tra đáp án', 'Phản hồi'],
    sheetIcon: 'clipboard-text', sheet: first ? [first.tieuDe, `Chờ duyệt · ${subjectName(first.monHocId)}`] : ['Không có đề chờ', 'Bạn đã xử lý hết']
  });

  const stats = statsRow([
    { ico: ph('hourglass-medium'), c: 'orange', label: 'Chờ duyệt', n: pending.length, note: 'Cần xử lý', alert: pending.length ? 'Mới' : '' },
    { ico: ph('check'), c: 'green', label: 'Đã duyệt', n: approved.length, note: 'Trong môn phụ trách' },
    { ico: ph('x'), c: 'purple', label: 'Từ chối', n: rejected.length, note: 'Đã trả lại giáo viên' },
    { ico: ph('books'), c: 'blue', label: 'Môn phụ trách', n: mine.length, note: 'Được phân công' }
  ]);

  const queue = pending.length
    ? `<div class="list">${pending.slice(0, 4).map(e => queueItem(e, subjectName)).join('')}</div>`
    : empty('Không còn đề nào chờ duyệt', 'sparkle');

  /* Đề theo môn và trạng thái: các môn được phân công, cộng thêm môn nào có đề mà chưa nằm trong danh sách */
  const ids = [...new Set([...mine.map(m => m.monHocId), ...exams.map(e => e.monHocId)])];
  const rows = ids.map(id => ({
    name: subjectName(id),
    values: Object.fromEntries(SEGS.map(s => [s.key, exams.filter(e => e.monHocId === id && e.trangThai === s.key).length]))
  }));

  const mySubjects = panel('Môn tôi phụ trách', `${mine.length} môn được phân công`,
    subjectList(mine, id => [[exams.filter(e => e.monHocId === id && e.trangThai === 'Pending').length, 'đề chờ duyệt'], [exams.filter(e => e.monHocId === id).length, 'đề']]));

  return top + stats + mySubjects
    + `<div class="two-col wide-left">${panel('Hàng đợi duyệt', `${pending.length} đề đang chờ`, queue, '<button class="link" data-go="pending">Xem tất cả</button>')}
       ${panel('Đề theo môn', 'Chia theo trạng thái', rows.length ? stackedBars(rows, SEGS) : empty('Chưa có đề nào được gửi duyệt'), legend(SEGS))}</div>`;
}
