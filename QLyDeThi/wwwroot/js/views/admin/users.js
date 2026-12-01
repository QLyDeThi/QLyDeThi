/* views/admin/users.js - QUẢN LÝ TÀI KHOẢN (chỉ Quản trị viên).
   API: GET/POST /api/NguoiDung, PUT /api/NguoiDung/{id}, PATCH /api/NguoiDung/{id}/khoa | mo-khoa
   Quy tắc của máy chủ:
   - Thêm tài khoản: KHÔNG nhập mật khẩu. Máy chủ tự sinh mật khẩu tạm, gửi qua email, tài khoản bắt đổi mật khẩu ở lần đăng nhập đầu.
     Nếu gửi email thất bại thì tài khoản vẫn được tạo nhưng ở trạng thái khóa (máy chủ vẫn trả thành công kèm lời nhắn).
   - Mã người dùng và tên đăng nhập không sửa được sau khi tạo. Email không được trùng. */
import { S } from '../../core/state.js';
import { $, $$, esc, ph } from '../../core/dom.js';
import { fmtDate } from '../../core/format.js';
import { modal, closeModal, confirmBox, invalid } from '../../core/modal.js';
import { toast } from '../../core/toast.js';
import { run } from '../../core/run.js';
import { render as rerender } from '../../core/router.js';
import { ROLES, ROLE_REV } from '../../config/roles.js';
import { usersApi } from '../../api/users.js';
import { section, empty } from '../../components/panel.js';
import { table } from '../../components/table.js';

const EMAIL_RE = /^\S+@\S+\.\S+$/;
let users = [];
const filter = { q: '', role: '', state: '' };   // giữ nguyên bộ lọc khi vẽ lại sau khi lưu

export async function load() {
  users = await usersApi.list();
}

export function render() {
  const roleOpts = Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${filter.role === k ? 'selected' : ''}>${r.name}</option>`).join('');
  return section('Tài khoản', `${users.length} tài khoản trong hệ thống`, '<button class="primary-btn" id="u-add">+ Thêm tài khoản</button>')
    + `<div class="toolbar">
        <input type="search" id="u-q" placeholder="Tìm tài khoản..." value="${esc(filter.q)}">
        <select id="u-role"><option value="">Tất cả vai trò</option>${roleOpts}</select>
        <select id="u-state"><option value="">Mọi trạng thái</option>
          <option value="on" ${filter.state === 'on' ? 'selected' : ''}>Hoạt động</option>
          <option value="off" ${filter.state === 'off' ? 'selected' : ''}>Bị khóa</option></select>
      </div><div id="u-table"></div>`;
}

export function bind(root) {
  const draw = () => { $('#u-table', root).innerHTML = tableHtml(); };
  draw();

  $('#u-add', root).onclick = () => userForm();
  $('#u-q', root).oninput = e => { filter.q = e.target.value; draw(); };
  $('#u-role', root).onchange = e => { filter.role = e.target.value; draw(); };
  $('#u-state', root).onchange = e => { filter.state = e.target.value; draw(); };

  /* Bấm nút trong bảng (bảng được vẽ lại khi lọc nên gắn ở khung ngoài) */
  $('#u-table', root).onclick = e => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const u = users.find(x => x.id === +b.dataset.id);
    if (!u) return;
    if (b.dataset.act === 'edit') userForm(u);
    else toggleLock(u);
  };
}

function visible() {
  const q = filter.q.trim().toLowerCase();
  return users.filter(u =>
    (!filter.role || u.role === filter.role) &&
    (!filter.state || (filter.state === 'on') === u.active) &&
    (!q || [u.code, u.username, u.fullName, u.email].some(v => v.toLowerCase().includes(q))));
}

function tableHtml() {
  const list = visible();
  if (!list.length) return `<div class="table-card">${empty(users.length ? 'Không có tài khoản nào khớp bộ lọc' : 'Chưa có tài khoản nào')}</div>`;
  return table(['Mã', 'Tên đăng nhập', 'Họ tên', 'Email', 'Vai trò', 'Trạng thái', 'Ngày tạo', ''], list.map(u => [
    esc(u.code), `<span class="code">${esc(u.username)}</span>`, esc(u.fullName), esc(u.email), esc(ROLES[u.role] ? ROLES[u.role].name : u.role),
    statusCell(u), fmtDate(u.createdAt),
    `<div class="row-actions"><button data-act="edit" data-id="${u.id}" title="Sửa">${ph('pencil-simple')}</button>
       <button data-act="lock" data-id="${u.id}" title="${u.active ? 'Khóa' : 'Mở khóa'}">${ph(u.active ? 'lock' : 'lock-open')}</button></div>`
  ]));
}

function statusCell(u) {
  const main = `<span class="status ${u.active ? 'approved' : 'rejected'}">${u.active ? 'Hoạt động' : 'Bị khóa'}</span>`;
  return u.mustChangePassword ? main + '<small class="why">Chưa đổi mật khẩu</small>' : main;
}

/* ---- Khóa / mở khóa ---- */
function toggleLock(u) {
  if (u.id === S.user.id) return toast('Không thể tự khóa chính mình', 'warn');
  const to = !u.active;
  const go = async () => { if (await run(null, () => (to ? usersApi.unlock(u.id) : usersApi.lock(u.id)), to ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản')) rerender(); };
  if (to) go();
  else confirmBox(`Khóa tài khoản "${u.username}"? Người này sẽ không đăng nhập được nữa.`, go, 'Khóa');
}

/* ---- Hộp thoại thêm / sửa: u = null là thêm mới ---- */
function userForm(u = null) {
  const edit = !!u, v = k => esc(u ? u[k] : '');
  const self = edit && u.id === S.user.id;
  const ov = modal(`<h2>${edit ? 'Sửa tài khoản' : 'Thêm tài khoản'}</h2>
    <div class="row">
      <div class="field"><label>Mã người dùng</label><input id="f-code" maxlength="30" value="${v('code')}" ${edit ? 'disabled' : ''}></div>
      <div class="field"><label>Tên đăng nhập</label><input id="f-user" maxlength="50" value="${v('username')}" ${edit ? 'disabled' : ''}></div>
    </div>
    <div class="field"><label>Họ tên</label><input id="f-full" maxlength="100" value="${v('fullName')}"></div>
    <div class="row">
      <div class="field"><label>Email</label><input id="f-mail" maxlength="150" value="${v('email')}"></div>
      <div class="field"><label>Số điện thoại</label><input id="f-tel" maxlength="20" value="${v('phone')}"></div>
    </div>
    <div class="field"><label>Vai trò</label><select id="f-role" ${self ? 'disabled' : ''}>
      ${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${(u ? u.role : 'teacher') === k ? 'selected' : ''}>${r.name}</option>`).join('')}</select></div>
    ${edit
      ? `<label class="check"><input type="checkbox" id="f-must" ${u.mustChangePassword ? 'checked' : ''}><span>Bắt đổi mật khẩu ở lần đăng nhập tới</span></label>`
      : '<div class="hint-box">Mật khẩu tạm do hệ thống tự tạo và gửi đến email này. Người dùng phải đổi mật khẩu ở lần đăng nhập đầu tiên.</div>'}
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="f-ok">${edit ? 'Lưu' : 'Tạo tài khoản'}</button></div>`);

  $('[data-close]', ov).onclick = () => closeModal(ov);
  $('#f-ok', ov).onclick = async e => {
    const el = id => $(id, ov);
    let bad = false;
    const need = (id, msg) => { if (!el(id).value.trim()) { invalid(el(id).parentElement, msg); bad = true; } };
    if (!edit) { need('#f-code', 'Nhập mã người dùng'); need('#f-user', 'Nhập tên đăng nhập'); }
    need('#f-full', 'Nhập họ tên');
    if (!el('#f-mail').value.trim()) { invalid(el('#f-mail').parentElement, 'Nhập email'); bad = true; }
    else if (!EMAIL_RE.test(el('#f-mail').value.trim())) { invalid(el('#f-mail').parentElement, 'Email không hợp lệ'); bad = true; }
    if (bad) return;

    const body = {
      hoTen: el('#f-full').value.trim(), email: el('#f-mail').value.trim(),
      soDienThoai: el('#f-tel').value.trim() || null, vaiTro: ROLE_REV[self ? S.user.role : el('#f-role').value]
    };
    if (edit) body.batDoiMatKhau = el('#f-must').checked;
    else Object.assign(body, { maNguoiDung: el('#f-code').value.trim(), tenDangNhap: el('#f-user').value.trim() });

    let reply = null;
    const ok = await run(e.currentTarget, async () => { reply = await (edit ? usersApi.edit(u.id, body) : usersApi.add(body)); }, edit ? 'Đã cập nhật tài khoản' : '');
    if (!ok) return;
    closeModal(ov);
    if (!edit) {
      /* Máy chủ báo thành công kể cả khi gửi email lỗi, nên đọc lời nhắn để báo đúng cho người dùng */
      const msg = (reply && reply.thongBao) || 'Đã tạo tài khoản';
      toast(msg, /thất bại/i.test(msg) ? 'warn' : '');
    }
    rerender();
  };
}
