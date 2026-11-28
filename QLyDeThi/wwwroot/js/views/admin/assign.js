/* views/admin/assign.js - PHÂN CÔNG MÔN HỌC cho giáo viên và trưởng bộ môn.
   API: GET /api/NguoiDung, GET /api/MonHoc, GET /api/PhanCongMonHoc,
        POST /api/PhanCongMonHoc { nguoiDungId, monHocId }, DELETE /api/PhanCongMonHoc/{nguoiDungId}/{monHocId}
   Máy chủ chỉ thêm / hủy từng cặp (người, môn), nên khi bấm Lưu màn hình so sánh với danh sách hiện có
   rồi gọi thêm hoặc hủy đúng những môn thay đổi. */
import { $, $$, esc } from '../../core/dom.js';
import { listNames } from '../../core/format.js';
import { toast } from '../../core/toast.js';
import { run } from '../../core/run.js';
import { render as rerender } from '../../core/router.js';
import { ROLES } from '../../config/roles.js';
import { usersApi } from '../../api/users.js';
import { subjectsApi } from '../../api/subjects.js';
import { assignApi } from '../../api/assign.js';
import { panel, empty } from '../../components/panel.js';

let staff = [], subjects = [], assigned = {}, usersById = {};
let selected = null;   // id người đang chọn, giữ lại khi vẽ lại sau khi lưu

export async function load() {
  const [users, subs, assign] = await Promise.all([usersApi.list(), subjectsApi.list(), assignApi.list()]);
  usersById = Object.fromEntries(users.map(u => [u.id, u]));
  staff = users.filter(u => ['teacher', 'approver'].includes(u.role));
  subjects = [...subs].sort((a, b) => a.code.localeCompare(b.code));
  assigned = assign;
  if (!staff.some(u => u.id === selected)) selected = staff.length ? staff[0].id : null;
}

export function render() {
  if (!staff.length) return `<div class="panel">${empty('Chưa có giáo viên hay trưởng bộ môn nào để phân công. Hãy thêm tài khoản trước.')}</div>`;
  if (!subjects.length) return `<div class="panel">${empty('Chưa có môn học nào để phân công. Hãy thêm môn học trước.')}</div>`;

  const options = staff.map(u => `<option value="${u.id}" ${u.id === selected ? 'selected' : ''}>${esc(u.fullName)} (${ROLES[u.role].name})${u.active ? '' : ' - bị khóa'}</option>`).join('');
  const left = `<div class="field"><label for="as-user">Chọn người dùng</label><select id="as-user">${options}</select></div>
    <label class="lbl">Môn phụ trách</label><div id="as-list" class="checks"></div>
    <div class="modal-foot left"><button class="btn-orange sm" id="as-save">Lưu phân công</button></div>`;

  /* Khung bên phải: mỗi môn đang do ai phụ trách */
  const who = {};
  Object.entries(assigned).forEach(([uid, ids]) => ids.forEach(sid => { if (usersById[uid]) (who[sid] = who[sid] || []).push(usersById[uid]); }));
  const right = subjects.map(s => {
    const names = (who[s.id] || []).map(u => u.fullName);
    return `<div class="check"><span><b>${esc(s.code)}</b> ${esc(s.name)}<br><span class="staff-list">${names.length ? esc(listNames(names, 4)) : 'Chưa có người phụ trách'}</span></span></div>`;
  }).join('');

  return `<div class="two-col wide-left">${panel('Phân công theo người', 'Tick các môn người này phụ trách', left)}
    ${panel('Ai đang phụ trách môn nào', `${subjects.length} môn`, `<div class="checks">${right}</div>`)}</div>`;
}

export function bind(root) {
  const sel = $('#as-user', root), list = $('#as-list', root);
  if (!sel) return;

  const draw = () => {
    const cur = assigned[selected] || [];
    list.innerHTML = subjects.map(s => `<label class="check"><input type="checkbox" value="${s.id}" ${cur.includes(s.id) ? 'checked' : ''}>
      <span>${esc(s.code)} - ${esc(s.name)}${s.active ? '' : '<small>(ngừng hoạt động)</small>'}</span></label>`).join('');
  };
  draw();
  sel.onchange = () => { selected = +sel.value; draw(); };

  $('#as-save', root).onclick = async e => {
    const cur = new Set(assigned[selected] || []);
    const want = new Set($$('input:checked', list).map(i => +i.value));
    const add = [...want].filter(id => !cur.has(id)), del = [...cur].filter(id => !want.has(id));
    if (!add.length && !del.length) return toast('Chưa có thay đổi nào', 'warn');

    await run(e.currentTarget, async () => {
      try {
        for (const id of add) await assignApi.add(selected, id);
        for (const id of del) await assignApi.del(selected, id);
      } finally { rerender(); }   // lỗi giữa chừng vẫn nạp lại để thấy đúng phần đã lưu được
    }, `Đã lưu phân công (thêm ${add.length}, hủy ${del.length})`);
  };
}
