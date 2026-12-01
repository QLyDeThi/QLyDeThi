/* views/admin/subjects.js - MÔN HỌC (thêm, sửa, ngừng hoạt động / mở lại).
   API: GET /api/MonHoc, POST /api/MonHoc, PUT /api/MonHoc/{id}, PATCH /api/MonHoc/{id}/ngung-hoat-dong | mo-hoat-dong
   Máy chủ không cho trùng mã môn hoặc tên môn. Không có API xóa môn, chỉ ngừng hoạt động. */
import { $, esc, ph } from '../../core/dom.js';
import { modal, closeModal, confirmBox, invalid } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { render as rerender } from '../../core/router.js';
import { subjectsApi } from '../../api/subjects.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';

let subjects = [];
const filter = { q: '' };

export async function load() {
  subjects = await subjectsApi.list();
}

export function render() {
  return section('Môn học', `${subjects.length} môn học trong hệ thống`, '<button class="primary-btn" id="s-add">+ Thêm môn</button>')
    + `<div class="toolbar"><input type="search" id="s-q" placeholder="Tìm theo mã môn hoặc tên môn..." value="${esc(filter.q)}"></div><div id="s-table"></div>`;
}

export function bind(root) {
  const draw = () => { $('#s-table', root).innerHTML = tableHtml(); };
  draw();
  $('#s-add', root).onclick = () => subjectForm();
  $('#s-q', root).oninput = e => { filter.q = e.target.value; draw(); };
  $('#s-table', root).onclick = e => {
    const b = e.target.closest('button[data-act]');
    const s = b && subjects.find(x => x.id === +b.dataset.id);
    if (!s) return;
    if (b.dataset.act === 'edit') subjectForm(s); else toggle(s);
  };
}

function tableHtml() {
  const q = filter.q.trim().toLowerCase();
  const list = subjects.filter(s => !q || s.code.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
  if (!list.length) return `<div class="table-card">${empty(subjects.length ? 'Không có môn nào khớp' : 'Chưa có môn học nào')}</div>`;
  return table(['Mã môn', 'Tên môn', 'Trạng thái', ''], list.map(s => [
    `<span class="code">${esc(s.code)}</span>`, esc(s.name),
    `<span class="status ${s.active ? 'approved' : 'rejected'}">${s.active ? 'Hoạt động' : 'Ngừng hoạt động'}</span>`,
    `<div class="row-actions"><button data-act="edit" data-id="${s.id}" title="Sửa">${ph('pencil-simple')}</button>
       <button data-act="lock" data-id="${s.id}" title="${s.active ? 'Ngừng hoạt động' : 'Mở lại'}">${ph(s.active ? 'lock' : 'lock-open')}</button></div>`
  ]));
}

function toggle(s) {
  const to = !s.active;
  const go = async () => { if (await run(null, () => (to ? subjectsApi.open(s.id) : subjectsApi.stop(s.id)), to ? 'Đã mở lại môn học' : 'Đã ngừng hoạt động môn học')) rerender(); };
  if (to) go();
  else confirmBox(`Ngừng hoạt động môn "${s.name}"?`, go, 'Ngừng hoạt động');
}

function subjectForm(s = null) {
  const edit = !!s;
  const ov = modal(`<h2>${edit ? 'Sửa môn học' : 'Thêm môn học'}</h2>
    <div class="field"><label>Mã môn</label><input id="f-code" maxlength="20" value="${esc(s ? s.code : '')}"></div>
    <div class="field"><label>Tên môn</label><input id="f-name" maxlength="100" value="${esc(s ? s.name : '')}"></div>
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="f-ok">Lưu</button></div>`);
  $('[data-close]', ov).onclick = () => closeModal(ov);
  $('#f-ok', ov).onclick = async e => {
    const c = $('#f-code', ov), n = $('#f-name', ov);
    let bad = false;
    if (!c.value.trim()) { invalid(c.parentElement, 'Nhập mã môn'); bad = true; }
    if (!n.value.trim()) { invalid(n.parentElement, 'Nhập tên môn'); bad = true; }
    if (bad) return;
    const body = { maMon: c.value.trim(), tenMon: n.value.trim() };
    if (await run(e.currentTarget, () => (edit ? subjectsApi.edit(s.id, body) : subjectsApi.add(body)), edit ? 'Đã cập nhật môn học' : 'Đã thêm môn học')) {
      closeModal(ov);
      rerender();
    }
  };
}
