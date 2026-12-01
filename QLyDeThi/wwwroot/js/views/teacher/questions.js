/* views/teacher/questions.js - NGÂN HÀNG CÂU HỎI của Giáo viên.
   API: GET /api/PhanCongMonHoc/cua-toi, GET /api/CauHoi, GET /api/Chuong, GET /api/DapAn/cau-hoi/{id}, và thêm/sửa/xóa ở question-form.js
   Danh sách gồm mọi câu hỏi thuộc các môn bạn phụ trách (cả của giáo viên khác); chỉ câu do chính bạn tạo mới sửa / xóa được.
   Máy chủ không cho xóa câu hỏi đã dùng trong đề thi. */
import { $, esc, ph } from '../../core/dom.js';
import { S } from '../../core/state.js';
import { confirmBox } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { render as rerender } from '../../core/router.js';
import { assignApi } from '../../api/assign.js';
import { chaptersApi } from '../../api/chapters.js';
import { questionsApi } from '../../api/questions.js';
import { DIFFICULTY, QUESTION_TYPE } from '../../config/enums.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';
import { pager } from '../../components/pager.js';
import { difficultyBadge, typeLabel } from '../../components/badge.js';
import { openQuestionForm, openQuestionView } from './question-form.js';

const PAGE = 12;
let mine = [], chapters = [], questions = [];
const f = { subject: '', chapter: '', diff: '', type: '', q: '', own: false, page: 1 };   // bộ lọc, giữ lại khi nạp lại

export async function load() {
  [mine, chapters, questions] = await Promise.all([assignApi.mine(), chaptersApi.list(), questionsApi.list()]);
  mine = [...mine].sort((a, b) => a.tenMon.localeCompare(b.tenMon));
  questions = [...questions].sort((a, b) => b.id - a.id);
}

export function render() {
  if (!mine.length) return `<div class="panel">${empty('Bạn chưa được phân công môn nào. Hãy liên hệ quản trị viên.')}</div>`;
  const sel = (id, label, items, cur) => `<select id="${id}"><option value="">${label}</option>${items.map(([v, t]) => `<option value="${v}" ${String(cur) === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  return section('Ngân hàng câu hỏi', `${questions.length} câu hỏi trong các môn bạn phụ trách`, '<button class="primary-btn" id="q-add">+ Thêm câu hỏi</button>')
    + `<div class="toolbar">
        <input type="search" id="q-q" placeholder="Tìm nội dung..." value="${esc(f.q)}">
        ${sel('q-sub', 'Mọi môn', mine.map(m => [m.monHocId, m.tenMon]), f.subject)}
        ${sel('q-ch', 'Mọi chương', chapters.filter(c => !f.subject || c.monHocId === +f.subject).map(c => [c.id, c.tenChuong]), f.chapter)}
        ${sel('q-diff', 'Mọi độ khó', Object.entries(DIFFICULTY).map(([k, d]) => [k, d.label]), f.diff)}
        ${sel('q-type', 'Mọi loại', Object.entries(QUESTION_TYPE), f.type)}
        <label class="check"><input type="checkbox" id="q-own" ${f.own ? 'checked' : ''}><span>Chỉ câu của tôi</span></label>
      </div><div id="q-table"></div>`;
}

export function bind(root) {
  if (!$('#q-add', root)) return;
  const draw = () => { $('#q-table', root).innerHTML = tableHtml(); };
  draw();

  const refill = () => { $('#q-ch', root).innerHTML = '<option value="">Mọi chương</option>' + chapters.filter(c => !f.subject || c.monHocId === +f.subject).map(c => `<option value="${c.id}">${esc(c.tenChuong)}</option>`).join(''); };
  const on = (id, key, ev = 'onchange', fn) => { $(id, root)[ev] = e => { f[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; f.page = 1; if (fn) fn(); draw(); }; };
  on('#q-q', 'q', 'oninput');
  on('#q-sub', 'subject', 'onchange', () => { f.chapter = ''; refill(); });
  on('#q-ch', 'chapter'); on('#q-diff', 'diff'); on('#q-type', 'type'); on('#q-own', 'own');

  $('#q-add', root).onclick = () => openQuestionForm({ mine, chapters, subjectId: +f.subject || 0, onDone: () => rerender() });
  $('#q-table', root).onclick = e => {
    const pg = e.target.closest('[data-page]');
    if (pg) { f.page = +pg.dataset.page; return draw(); }
    const b = e.target.closest('button[data-act]');
    const q = b && questions.find(x => x.id === +b.dataset.id);
    if (!q) return;
    if (b.dataset.act === 'view') openQuestionView(q);
    else if (b.dataset.act === 'edit') openQuestionForm({ q, mine, chapters, onDone: () => rerender() });
    else confirmBox('Xóa câu hỏi này khỏi ngân hàng? Câu đã dùng trong đề thi sẽ không xóa được.',
      async () => { if (await run(null, () => questionsApi.del(q.id), 'Đã xóa câu hỏi')) rerender(); }, 'Xóa');
  };
}

function filtered() {
  const k = f.q.trim().toLowerCase();
  return questions.filter(q => (!f.subject || q.monHocId === +f.subject) && (!f.chapter || q.chuongId === +f.chapter) && (!f.diff || q.doKho === +f.diff)
    && (!f.type || q.loaiCauHoi === f.type) && (!f.own || q.nguoiTaoId === S.user.id) && (!k || q.noiDung.toLowerCase().includes(k)));
}

function tableHtml() {
  const list = filtered();
  if (!list.length) return `<div class="table-card">${empty(questions.length ? 'Không có câu hỏi nào khớp bộ lọc' : 'Chưa có câu hỏi nào. Bấm "+ Thêm câu hỏi" để bắt đầu.')}</div>`;
  const pages = Math.ceil(list.length / PAGE);
  f.page = Math.min(f.page, pages);
  const rows = list.slice((f.page - 1) * PAGE, f.page * PAGE).map(q => {
    const own = q.nguoiTaoId === S.user.id;
    return [`<span class="trunc">${esc(q.noiDung.length > 130 ? q.noiDung.slice(0, 130) + '…' : q.noiDung)}</span>`,
      esc(q.tenMon) + `<small>${esc(q.tenChuong)}</small>`, typeLabel(q.loaiCauHoi), difficultyBadge(q.doKho), own ? 'Bạn' : esc(q.tenNguoiTao),
      `<div class="row-actions"><button data-act="view" data-id="${q.id}" title="Xem">${ph('eye')}</button>${own ? `<button data-act="edit" data-id="${q.id}" title="Sửa">${ph('pencil-simple')}</button><button data-act="del" data-id="${q.id}" title="Xóa">${ph('trash')}</button>` : ''}</div>`];
  });
  return table(['Nội dung', 'Môn · Chương', 'Loại', 'Độ khó', 'Người tạo', ''], rows)
    + pager(f.page, pages) + `<p class="muted" style="text-align:center">${list.length} câu hỏi</p>`;
}
