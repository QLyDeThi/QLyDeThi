/* views/examiner/home.js - TỔNG QUAN của Bộ khảo thí.
   API dùng: GET /api/Dethi (tất cả đề), GET /api/MonHoc (tên môn)
   Chỉ đề Approved mới xuất được. Đề nháp là việc riêng của giáo viên nên trang này bỏ qua đề Draft.
   Lịch sử xuất file ở màn exports.js. */
import { S } from '../../core/state.js';
import { ph } from '../../core/dom.js';
import { newestFirst } from '../../core/format.js';
import { STATUS } from '../../config/enums.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { hero } from '../../components/hero.js';
import { statsRow } from '../../components/stat-card.js';
import { panel, empty } from '../../components/panel.js';
import { donut } from '../../components/charts.js';
import { readyCard } from '../../components/exam-items.js';

let D = null;

export async function load() {
  const [all, subjects] = await Promise.all([examsApi.list(), subjectsApi.list()]);

  const exams = all.filter(e => e.trangThai !== 'Draft');
  const nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
  const subjectName = id => nameOf[id] || 'Môn #' + id;
  const inStatus = st => exams.filter(e => e.trangThai === st);
  const ready = newestFirst(inStatus('Approved'), 'ngayDuyet');

  D = { exams, subjectName, inStatus, ready };

  S.badges = {};
  S.notifications = ready.slice(0, 3).map(e => ({ ico: ph('check'), c: 'ok', title: `Đề "${e.tieuDe}" sẵn sàng xuất`, sub: subjectName(e.monHocId) }));
  S.sideCard = '';
}

export function render() {
  const { exams, subjectName, inStatus, ready } = D;
  const pending = inStatus('Pending').length, rejected = inStatus('Rejected').length;
  const subjectsReady = new Set(ready.map(e => e.monHocId)).size;
  const latest = ready[0];

  const top = hero({
    chip: `${ph('printer')} Bộ khảo thí`, mark: 'Xuất đề', h1: ' Word, PDF cho kỳ thi',
    sub: ready.length ? `Có <b>${ready.length} đề</b> đã duyệt, sẵn sàng để xuất.` : 'Chưa có đề nào được duyệt để xuất.',
    actions: [{ label: `${ph('download-simple')} Xuất đề ngay`, go: 'approved' }],
    stats: [[ready.length, 'đề sẵn sàng'], [subjectsReady, 'môn có đề'], [pending, 'chờ duyệt']],
    cap: ph('printer'), tags: ['Word (.docx)', 'PDF A4', 'Đáp án'],
    sheetIcon: 'file-text', sheet: latest ? [latest.tieuDe, `Đã duyệt · ${subjectName(latest.monHocId)}`] : ['Chưa có đề', 'Chờ trưởng bộ môn duyệt']
  });

  const stats = statsRow([
    { ico: ph('check-circle'), c: 'green', label: 'Đề sẵn sàng xuất', n: ready.length, note: 'Đã được duyệt' },
    { ico: ph('books'), c: 'orange', label: 'Môn có đề đã duyệt', n: subjectsReady, note: 'Môn có thể xuất đề' },
    { ico: ph('hourglass-medium'), c: 'blue', label: 'Đang chờ duyệt', n: pending, note: 'Chưa xuất được' },
    { ico: ph('x'), c: 'purple', label: 'Bị từ chối', n: rejected, note: 'Giáo viên đang sửa' }
  ]);

  const list = ready.length
    ? `<div class="list">${ready.slice(0, 6).map(e => readyCard(e, subjectName)).join('')}</div>`
    : empty('Chưa có đề nào được duyệt');

  const byStatus = exams.length
    ? donut(['Approved', 'Pending', 'Rejected'].map(k => ({ label: STATUS[k].label, n: inStatus(k).length, color: STATUS[k].color })), 'đề thi')
    : empty('Chưa có đề nào được gửi duyệt');

  return top + stats
    + `<div class="two-col wide-left">${panel('Đề sẵn sàng xuất', `${ready.length} đề đã duyệt`, list, '<button class="link" data-go="approved">Xem tất cả</button>')}
       ${panel('Đề theo trạng thái', 'Không gồm đề nháp', byStatus)}</div>`;
}
