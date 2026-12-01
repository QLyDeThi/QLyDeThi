/* views/examiner/approved.js - ĐỀ ĐÃ DUYỆT của Bộ khảo thí: xem đề và xuất file.
   API: GET /api/Dethi (BoKhaoThi thấy tất cả, màn này chỉ giữ đề Approved), GET /api/MonHoc,
        GET /api/Dethi/{id}/xuat/{word|dap-an-word|pdf|dap-an-pdf} (tải file về máy, máy chủ ghi lịch sử xuất) */
import { $, esc, ph } from '../../core/dom.js';
import { fmtDate, fmtNum, newestFirst } from '../../core/format.js';
import { run } from '../../core/run.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';
import { openReview } from '../approver/exam-review.js';

let exams = [], nameOf = {};
const f = { subject: '', q: '' };
const subjectName = id => nameOf[id] || 'Môn #' + id;
const KINDS = [['word', `${ph('file-doc')} Đề Word`], ['dap-an-word', `${ph('key')} Đáp án Word`], ['pdf', `${ph('file-pdf')} Đề PDF`], ['dap-an-pdf', `${ph('key')} Đáp án PDF`]];

export async function load() {
  const [list, subjects] = await Promise.all([examsApi.list(), subjectsApi.list()]);
  exams = newestFirst(list.filter(e => e.trangThai === 'Approved'), 'ngayDuyet');
  nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
}

export function render() {
  const ids = [...new Set(exams.map(e => e.monHocId))];
  return section('Đề đã duyệt', exams.length ? `${exams.length} đề sẵn sàng xuất` : 'Chưa có đề nào được duyệt', '')
    + (exams.length ? `<div class="toolbar"><input type="search" id="a-q" placeholder="Tìm theo tiêu đề..." value="${esc(f.q)}">
        <select id="a-sub"><option value="">Mọi môn</option>${ids.map(id => `<option value="${id}" ${String(id) === f.subject ? 'selected' : ''}>${esc(subjectName(id))}</option>`).join('')}</select></div>` : '')
    + '<div id="a-table"></div>';
}

export function bind(root) {
  const draw = () => { $('#a-table', root).innerHTML = tableHtml(); };
  draw();
  const q = $('#a-q', root), sub = $('#a-sub', root);
  if (q) { q.oninput = e => { f.q = e.target.value; draw(); }; sub.onchange = e => { f.subject = e.target.value; draw(); }; }
  $('#a-table', root).onclick = async e => {
    const b = e.target.closest('button[data-id]'); if (!b) return;
    const x = exams.find(v => v.id === +b.dataset.id); if (!x) return;
    if (b.dataset.k === 'view') return openReview({ exam: x, subjectName, readonly: true, onDone: () => { } });

    await run(b, async () => { await examsApi.exportFile(x.id, b.dataset.k); }, 'Đã tải file về máy');
  };
}

function tableHtml() {
  if (!exams.length) return `<div class="table-card">${empty('Chưa có đề nào được duyệt để xuất')}</div>`;
  const k = f.q.trim().toLowerCase();
  const list = exams.filter(e => (!f.subject || e.monHocId === +f.subject) && (!k || e.tieuDe.toLowerCase().includes(k)));
  if (!list.length) return `<div class="table-card">${empty('Không có đề nào khớp bộ lọc')}</div>`;
  return table(['Mã', 'Tiêu đề', 'Môn học', 'Thời gian · Điểm', 'Ngày duyệt', 'Xuất file'], list.map(e => [
    `<span class="code">#${e.id}</span>`, esc(e.tieuDe), esc(subjectName(e.monHocId)), `${e.thoiGianLam} phút · ${fmtNum(e.tongDiem)} điểm`, fmtDate(e.ngayDuyet),
    `<div class="export-btns"><button class="btn-ghost sm" data-id="${e.id}" data-k="view">${ph('eye')} Xem</button>${KINDS.map(([k2, l]) => `<button class="btn-orange sm" data-id="${e.id}" data-k="${k2}">${l}</button>`).join('')}</div>`
  ]));
}
