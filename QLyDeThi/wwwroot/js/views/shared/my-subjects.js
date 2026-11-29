/* views/shared/my-subjects.js - MÔN PHỤ TRÁCH: các môn bạn được quản trị viên phân công (Giáo viên và Trưởng bộ môn dùng chung).
   API: GET /api/PhanCongMonHoc/cua-toi, GET /api/Chuong, GET /api/CauHoi, GET /api/Dethi
   Giáo viên thấy số đề do mình tạo; Trưởng bộ môn thấy số đề chờ duyệt, đã duyệt, từ chối trong môn. */
import { S } from '../../core/state.js';
import { esc } from '../../core/dom.js';
import { assignApi } from '../../api/assign.js';
import { chaptersApi } from '../../api/chapters.js';
import { questionsApi } from '../../api/questions.js';
import { examsApi } from '../../api/exams.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';

let D = null;

export async function load() {
  const [mine, chapters, questions, exams] = await Promise.all([assignApi.mine(), chaptersApi.list(), questionsApi.list(), examsApi.list()]);
  D = { mine: [...mine].sort((a, b) => a.tenMon.localeCompare(b.tenMon)), chapters, questions, exams };
}

export function render() {
  const { mine, chapters, questions, exams } = D;
  const teacher = S.user.role === 'teacher';
  if (!mine.length) return section('Môn phụ trách', 'Các môn bạn được phân công', '') + `<div class="panel">${empty('Bạn chưa được phân công môn nào. Hãy liên hệ quản trị viên.')}</div>`;

  const head = teacher ? ['Mã môn', 'Tên môn', 'Chương', 'Câu hỏi', 'Đề của tôi', 'Đã duyệt'] : ['Mã môn', 'Tên môn', 'Chương', 'Câu hỏi', 'Chờ duyệt', 'Đã duyệt', 'Từ chối'];
  const rows = mine.map(m => {
    const ch = chapters.filter(c => c.monHocId === m.monHocId).sort((a, b) => a.thuTu - b.thuTu);
    const ex = exams.filter(e => e.monHocId === m.monHocId), n = st => ex.filter(e => e.trangThai === st).length;
    const name = `<b>${esc(m.tenMon)}</b>` + (ch.length ? `<small>${ch.map(c => esc(c.tenChuong)).join(' · ')}</small>` : '<small>Chưa có chương nào</small>');
    const base = [`<span class="code">${esc(m.maMon)}</span>`, name, ch.length, questions.filter(q => q.monHocId === m.monHocId).length];
    return teacher ? [...base, ex.length, n('Approved')] : [...base, n('Pending'), n('Approved'), n('Rejected')];
  });
  return section('Môn phụ trách', `Bạn được phân công ${mine.length} môn`, teacher ? '<button class="primary-btn" data-go="chapters">Quản lý chương</button>' : '')
    + table(head, rows);
}
