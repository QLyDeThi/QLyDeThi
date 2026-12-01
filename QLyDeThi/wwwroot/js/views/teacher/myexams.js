/* views/teacher/myexams.js - ĐỀ CỦA TÔI: danh sách đề do giáo viên tạo, xem chi tiết, gửi duyệt, xóa nháp.
   API: GET /api/Dethi, GET /api/MonHoc, và các thao tác ở exam-detail.js */
import { $, esc, ph } from '../../core/dom.js';
import { fmtDate, fmtNum, newestFirst } from '../../core/format.js';
import { CREATE_MODE, STATUS } from '../../config/enums.js';
import { confirmBox } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { render as rerender } from '../../core/router.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';
import { statusBadge } from '../../components/badge.js';
import { openExamDetail, canEdit } from './exam-detail.js';

let exams = [], nameOf = {};
const f = { status: '', q: '' };
const subjectName = id => nameOf[id] || 'Môn #' + id;

export async function load() {
  const [list, subjects] = await Promise.all([examsApi.list(), subjectsApi.list()]);
  exams = newestFirst(list, 'ngayTao');
  nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
}

export function render() {
  return section('Đề của tôi', `${exams.length} đề do bạn tạo`, '<button class="primary-btn" data-go="create">+ Tạo đề thi</button>')
    + `<div class="toolbar"><input type="search" id="m-q" placeholder="Tìm theo tiêu đề..." value="${esc(f.q)}">
        <select id="m-st"><option value="">Mọi trạng thái</option>${Object.entries(STATUS).map(([k, s]) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${s.label}</option>`).join('')}</select></div>
       <div id="m-table"></div>`;
}

export function bind(root) {
  const draw = () => { $('#m-table', root).innerHTML = tableHtml(); };
  draw();
  $('#m-q', root).oninput = e => { f.q = e.target.value; draw(); };
  $('#m-st', root).onchange = e => { f.status = e.target.value; draw(); };
  $('#m-table', root).onclick = e => {
    const b = e.target.closest('button[data-act]');
    const x = b && exams.find(v => v.id === +b.dataset.id);
    if (!x) return;
    if (b.dataset.act === 'view') openExamDetail({ exam: x, subjectName, onDone: () => rerender() });
    else if (b.dataset.act === 'send') confirmBox(`Gửi đề "${x.tieuDe}" cho trưởng bộ môn duyệt?`, async () => { if (await run(null, () => examsApi.submit(x.id), 'Đã gửi duyệt')) rerender(); }, 'Gửi duyệt');
    else confirmBox(`Xóa đề "${x.tieuDe}"? Không thể khôi phục.`, async () => { if (await run(null, () => examsApi.del(x.id), 'Đã xóa đề thi')) rerender(); }, 'Xóa');
  };
}

function tableHtml() {
  const k = f.q.trim().toLowerCase();
  const list = exams.filter(e => (!f.status || e.trangThai === f.status) && (!k || e.tieuDe.toLowerCase().includes(k)));
  if (!list.length) return `<div class="table-card">${empty(exams.length ? 'Không có đề nào khớp bộ lọc' : 'Bạn chưa tạo đề thi nào')}</div>`;
  return table(['Mã', 'Tiêu đề', 'Môn học', 'Cách tạo', 'Thời gian · Điểm', 'Trạng thái', 'Ngày tạo', ''], list.map(e => [
    `<span class="code">#${e.id}</span>`,
    esc(e.tieuDe) + (e.trangThai === 'Rejected' ? `<small class="why">Lý do: ${esc(e.lyDoTuChoi || 'Không ghi lý do')}</small>` : ''),
    esc(subjectName(e.monHocId)), CREATE_MODE[e.cachTao] || esc(e.cachTao), `${e.thoiGianLam} phút · ${fmtNum(e.tongDiem)} điểm`, statusBadge(e.trangThai), fmtDate(e.ngayTao),
    `<div class="row-actions"><button data-act="view" data-id="${e.id}" title="Xem chi tiết">${ph('eye')}</button>${canEdit(e) ? `<button data-act="send" data-id="${e.id}" title="Gửi duyệt">${ph('paper-plane-tilt')}</button>` : ''}${e.trangThai === 'Draft' ? `<button data-act="del" data-id="${e.id}" title="Xóa">${ph('trash')}</button>` : ''}</div>`
  ]));
}
