/* views/approver/history.js - LỊCH SỬ DUYỆT: các đề đã duyệt hoặc đã từ chối.
   API: GET /api/Dethi (đề thuộc môn mình phụ trách), GET /api/MonHoc
   Mặc định chỉ hiện đề do chính bạn xử lý (nguoiDuyetId); bỏ tick để xem cả đề do trưởng bộ môn khác của cùng môn xử lý. */
import { $, esc, ph } from '../../core/dom.js';
import { S } from '../../core/state.js';
import { fmtDate, fmtNum } from '../../core/format.js';
import { STATUS } from '../../config/enums.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';
import { statusBadge } from '../../components/badge.js';
import { openReview } from './exam-review.js';

let exams = [], nameOf = {};
const f = { status: '', subject: '', q: '', own: true };
const subjectName = id => nameOf[id] || 'Môn #' + id;

export async function load() {
  const [list, subjects] = await Promise.all([examsApi.list(), subjectsApi.list()]);
  exams = list.filter(e => e.trangThai === 'Approved' || e.trangThai === 'Rejected').sort((a, b) => new Date(b.ngayDuyet || 0) - new Date(a.ngayDuyet || 0));
  nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
}

export function render() {
  const ids = [...new Set(exams.map(e => e.monHocId))];
  return section('Lịch sử duyệt', 'Các đề đã được duyệt hoặc từ chối', '')
    + `<div class="toolbar"><input type="search" id="h-q" placeholder="Tìm theo tiêu đề..." value="${esc(f.q)}">
        <select id="h-st"><option value="">Duyệt và từ chối</option>${['Approved', 'Rejected'].map(k => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${STATUS[k].label}</option>`).join('')}</select>
        <select id="h-sub"><option value="">Mọi môn</option>${ids.map(id => `<option value="${id}" ${String(id) === f.subject ? 'selected' : ''}>${esc(subjectName(id))}</option>`).join('')}</select>
        <label class="check"><input type="checkbox" id="h-own" ${f.own ? 'checked' : ''}><span>Chỉ đề tôi xử lý</span></label></div>
       <div id="h-table"></div>`;
}

export function bind(root) {
  const draw = () => { $('#h-table', root).innerHTML = tableHtml(); };
  draw();
  $('#h-q', root).oninput = e => { f.q = e.target.value; draw(); };
  $('#h-st', root).onchange = e => { f.status = e.target.value; draw(); };
  $('#h-sub', root).onchange = e => { f.subject = e.target.value; draw(); };
  $('#h-own', root).onchange = e => { f.own = e.target.checked; draw(); };
  $('#h-table', root).onclick = e => {
    const b = e.target.closest('button[data-id]');
    const x = b && exams.find(v => v.id === +b.dataset.id);
    if (x) openReview({ exam: x, subjectName, readonly: true, onDone: () => { } });
  };
}

function tableHtml() {
  const k = f.q.trim().toLowerCase();
  const list = exams.filter(e => (!f.status || e.trangThai === f.status) && (!f.subject || e.monHocId === +f.subject)
    && (!f.own || e.nguoiDuyetId === S.user.id) && (!k || e.tieuDe.toLowerCase().includes(k)));
  if (!list.length) return `<div class="table-card">${empty(exams.length ? 'Không có đề nào khớp bộ lọc' : 'Chưa có đề nào được xử lý')}</div>`;
  return table(['Mã', 'Tiêu đề', 'Môn học', 'Điểm', 'Kết quả', 'Ngày xử lý', ''], list.map(e => [
    `<span class="code">#${e.id}</span>`,
    esc(e.tieuDe) + (e.trangThai === 'Rejected' ? `<small class="why">Lý do: ${esc(e.lyDoTuChoi || 'Không ghi lý do')}</small>` : ''),
    esc(subjectName(e.monHocId)), fmtNum(e.tongDiem), statusBadge(e.trangThai), fmtDate(e.ngayDuyet),
    `<div class="row-actions"><button data-id="${e.id}" title="Xem đề">${ph('eye')}</button></div>`
  ]));
}
