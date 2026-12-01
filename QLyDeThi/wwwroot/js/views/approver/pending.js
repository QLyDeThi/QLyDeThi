/* views/approver/pending.js - ĐỀ CHỜ DUYỆT của Trưởng bộ môn.
   API: GET /api/Dethi/cho-duyet (chỉ đề Pending thuộc môn mình phụ trách), GET /api/MonHoc
   Đề cũ nhất đứng trên cùng. Bấm "Xem xét" để đọc đề rồi duyệt hoặc từ chối (exam-review.js). */
import { $, esc, ph } from '../../core/dom.js';
import { fmtDate, fmtNum } from '../../core/format.js';
import { CREATE_MODE } from '../../config/enums.js';
import { render as rerender } from '../../core/router.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';
import { openReview } from './exam-review.js';

let exams = [], nameOf = {};
const f = { subject: '', q: '' };
const subjectName = id => nameOf[id] || 'Môn #' + id;

export async function load() {
  const [list, subjects] = await Promise.all([examsApi.pending(), subjectsApi.list()]);
  exams = [...list].sort((a, b) => new Date(a.ngayTao) - new Date(b.ngayTao));
  nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
}

export function render() {
  const ids = [...new Set(exams.map(e => e.monHocId))];
  return section('Đề chờ duyệt', exams.length ? `${exams.length} đề đang chờ bạn xem xét, đề gửi sớm nhất ở trên cùng` : 'Không có đề nào đang chờ', '')
    + (exams.length ? `<div class="toolbar"><input type="search" id="p-q" placeholder="Tìm theo tiêu đề..." value="${esc(f.q)}">
        <select id="p-sub"><option value="">Mọi môn</option>${ids.map(id => `<option value="${id}" ${String(id) === f.subject ? 'selected' : ''}>${esc(subjectName(id))}</option>`).join('')}</select></div>` : '')
    + '<div id="p-table"></div>';
}

export function bind(root) {
  const draw = () => { $('#p-table', root).innerHTML = tableHtml(); };
  draw();
  const q = $('#p-q', root), sub = $('#p-sub', root);
  if (q) { q.oninput = e => { f.q = e.target.value; draw(); }; sub.onchange = e => { f.subject = e.target.value; draw(); }; }
  $('#p-table', root).onclick = e => {
    const b = e.target.closest('button[data-id]');
    const x = b && exams.find(v => v.id === +b.dataset.id);
    if (x) openReview({ exam: x, subjectName, onDone: () => rerender() });
  };
}

function tableHtml() {
  if (!exams.length) return `<div class="table-card">${empty('Không còn đề nào chờ duyệt', 'sparkle')}</div>`;
  const k = f.q.trim().toLowerCase();
  const list = exams.filter(e => (!f.subject || e.monHocId === +f.subject) && (!k || e.tieuDe.toLowerCase().includes(k)));
  if (!list.length) return `<div class="table-card">${empty('Không có đề nào khớp bộ lọc')}</div>`;
  return table(['Mã', 'Tiêu đề', 'Môn học', 'Cách tạo', 'Thời gian · Điểm', 'Ngày tạo', ''], list.map(e => [
    `<span class="code">#${e.id}</span>`, esc(e.tieuDe), esc(subjectName(e.monHocId)), CREATE_MODE[e.cachTao] || esc(e.cachTao),
    `${e.thoiGianLam} phút · ${fmtNum(e.tongDiem)} điểm`, fmtDate(e.ngayTao),
    `<button class="btn-orange sm" data-id="${e.id}">Xem xét</button>`
  ]));
}
