/* views/examiner/exports.js - LỊCH SỬ XUẤT FILE: ai xuất đề nào, loại file gì, lúc nào.
   API: GET /api/LichSuXuat (LichSuXuatController.cs, 500 lần gần nhất), GET /api/MonHoc
   Mặc định hiện mọi lần xuất của Bộ khảo thí; tick "Chỉ của tôi" để lọc theo người xuất. */
import { $, esc, ph } from '../../core/dom.js';
import { S } from '../../core/state.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';

const TYPES = { 'word': 'Đề Word', 'dap-an-word': 'Đáp án Word', 'pdf': 'Đề PDF', 'dap-an-pdf': 'Đáp án PDF' };
const TYPE_ICO = { 'word': 'file-doc', 'dap-an-word': 'key', 'pdf': 'file-pdf', 'dap-an-pdf': 'key' };
let rows = [], nameOf = {};
const f = { type: '', subject: '', q: '', own: false };
const subjectName = id => nameOf[id] || 'Môn #' + id;
const fmtTime = iso => new Date(iso).toLocaleString('vi-VN', { hour12: false });

export async function load() {
  const [list, subjects] = await Promise.all([examsApi.exportHistory(), subjectsApi.list()]);
  rows = list;
  nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
}

export function render() {
  const ids = [...new Set(rows.map(r => r.monHocId))];
  return section('Lịch sử xuất', `${rows.length} lần xuất gần nhất`, '')
    + `<div class="toolbar"><input type="search" id="x-q" placeholder="Tìm theo tên đề hoặc người xuất..." value="${esc(f.q)}">
        <select id="x-type"><option value="">Mọi loại file</option>${Object.entries(TYPES).map(([k, l]) => `<option value="${k}" ${f.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select id="x-sub"><option value="">Mọi môn</option>${ids.map(id => `<option value="${id}" ${String(id) === f.subject ? 'selected' : ''}>${esc(subjectName(id))}</option>`).join('')}</select>
        <label class="check"><input type="checkbox" id="x-own" ${f.own ? 'checked' : ''}><span>Chỉ của tôi</span></label></div>
       <div id="x-table"></div>`;
}

export function bind(root) {
  const draw = () => { $('#x-table', root).innerHTML = tableHtml(); };
  draw();
  $('#x-q', root).oninput = e => { f.q = e.target.value; draw(); };
  $('#x-type', root).onchange = e => { f.type = e.target.value; draw(); };
  $('#x-sub', root).onchange = e => { f.subject = e.target.value; draw(); };
  $('#x-own', root).onchange = e => { f.own = e.target.checked; draw(); };
}

function tableHtml() {
  const k = f.q.trim().toLowerCase();
  const list = rows.filter(r => (!f.type || r.loaiFile === f.type) && (!f.subject || r.monHocId === +f.subject) && (!f.own || r.nguoiXuatId === S.user.id)
    && (!k || r.tieuDe.toLowerCase().includes(k) || (r.tenNguoiXuat || '').toLowerCase().includes(k)));
  if (!list.length) return `<div class="table-card">${empty(rows.length ? 'Không có lần xuất nào khớp bộ lọc' : 'Chưa có lần xuất nào. Hãy xuất một đề ở mục Đề đã duyệt.')}</div>`;
  return table(['Thời gian', 'Đề thi', 'Môn học', 'Loại file', 'Tên file', 'Người xuất'], list.map(r => [
    fmtTime(r.thoiGian), `<span class="code">#${r.deThiId}</span> ${esc(r.tieuDe)}`, esc(subjectName(r.monHocId)),
    TYPES[r.loaiFile] ? `${ph(TYPE_ICO[r.loaiFile])} ${TYPES[r.loaiFile]}` : esc(r.loaiFile), esc(r.tenFile), esc(r.tenNguoiXuat)
  ]));
}
