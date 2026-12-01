/* views/teacher/chapters.js - CHƯƠNG của các môn được phân công (chỉ Giáo viên).
   API: GET /api/PhanCongMonHoc/cua-toi, GET /api/Chuong, GET /api/CauHoi (đếm số câu mỗi chương),
        POST /api/Chuong, PUT /api/Chuong/{id}, DELETE /api/Chuong/{id}
   Máy chủ: không trùng tên chương và không trùng thứ tự trong cùng môn; không xóa được chương đã có câu hỏi hoặc ma trận. */
import { $, esc, ph } from '../../core/dom.js';
import { modal, closeModal, confirmBox, invalid } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { render as rerender } from '../../core/router.js';
import { assignApi } from '../../api/assign.js';
import { chaptersApi } from '../../api/chapters.js';
import { questionsApi } from '../../api/questions.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';

let mine = [], chapters = [], questions = [];
let selected = null;   // môn đang xem, giữ lại khi nạp lại

export async function load() {
  [mine, chapters, questions] = await Promise.all([assignApi.mine(), chaptersApi.list(), questionsApi.list()]);
  mine = [...mine].sort((a, b) => a.tenMon.localeCompare(b.tenMon));
  if (!mine.some(m => m.monHocId === selected)) selected = mine.length ? mine[0].monHocId : null;
}

const ofSubject = () => chapters.filter(c => c.monHocId === selected).sort((a, b) => a.thuTu - b.thuTu);

export function render() {
  if (!mine.length) return `<div class="panel">${empty('Bạn chưa được phân công môn nào. Hãy liên hệ quản trị viên.')}</div>`;
  return section('Chương', 'Thêm, sửa, xóa chương của môn bạn phụ trách', '<button class="primary-btn" id="c-add">+ Thêm chương</button>')
    + `<div class="toolbar"><select id="c-sub">${mine.map(m => `<option value="${m.monHocId}" ${m.monHocId === selected ? 'selected' : ''}>${esc(m.maMon)} - ${esc(m.tenMon)}</option>`).join('')}</select></div>
       <div id="c-table"></div>`;
}

export function bind(root) {
  if (!$('#c-sub', root)) return;
  const draw = () => { $('#c-table', root).innerHTML = tableHtml(); };
  draw();
  $('#c-sub', root).onchange = e => { selected = +e.target.value; draw(); };
  $('#c-add', root).onclick = () => chapterForm();
  $('#c-table', root).onclick = e => {
    const b = e.target.closest('button[data-act]');
    const c = b && chapters.find(x => x.id === +b.dataset.id);
    if (!c) return;
    if (b.dataset.act === 'edit') chapterForm(c);
    else confirmBox(`Xóa chương "${c.tenChuong}"? Chỉ xóa được khi chương chưa có câu hỏi hay ma trận nào.`,
      async () => { if (await run(null, () => chaptersApi.del(c.id), 'Đã xóa chương')) rerender(); }, 'Xóa');
  };
}

function tableHtml() {
  const list = ofSubject();
  if (!list.length) return `<div class="table-card">${empty('Môn này chưa có chương nào. Bấm "+ Thêm chương" để tạo.')}</div>`;
  return table(['Thứ tự', 'Tên chương', 'Số câu hỏi', ''], list.map(c => [
    `<span class="code">${c.thuTu}</span>`, esc(c.tenChuong), questions.filter(q => q.chuongId === c.id).length,
    `<div class="row-actions"><button data-act="edit" data-id="${c.id}" title="Sửa">${ph('pencil-simple')}</button><button data-act="del" data-id="${c.id}" title="Xóa">${ph('trash')}</button></div>`
  ]));
}

function chapterForm(c = null) {
  const edit = !!c;
  const next = ofSubject().reduce((m, x) => Math.max(m, x.thuTu), 0) + 1;
  const ov = modal(`<h2>${edit ? 'Sửa chương' : 'Thêm chương'}</h2>
    <div class="field"><label>Tên chương</label><input id="f-name" maxlength="200" value="${esc(c ? c.tenChuong : '')}"></div>
    <div class="field"><label>Thứ tự (số nguyên lớn hơn 0, không trùng chương khác)</label><input id="f-order" type="number" min="1" step="1" value="${c ? c.thuTu : next}"></div>
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="f-ok">Lưu</button></div>`);
  $('[data-close]', ov).onclick = () => closeModal(ov);
  $('#f-ok', ov).onclick = async e => {
    const n = $('#f-name', ov), o = $('#f-order', ov);
    let bad = false;
    if (!n.value.trim()) { invalid(n.parentElement, 'Nhập tên chương'); bad = true; }
    if (!(Number.isInteger(+o.value) && +o.value > 0)) { invalid(o.parentElement, 'Thứ tự phải là số nguyên lớn hơn 0'); bad = true; }
    if (bad) return;
    const body = { tenChuong: n.value.trim(), thuTu: +o.value };
    if (await run(e.currentTarget, () => (edit ? chaptersApi.edit(c.id, body) : chaptersApi.add({ monHocId: selected, ...body })), edit ? 'Đã cập nhật chương' : 'Đã thêm chương')) {
      closeModal(ov);
      rerender();
    }
  };
}
