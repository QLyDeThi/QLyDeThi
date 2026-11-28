/* views/auth/change-password.js - màn hình ĐỔI MẬT KHẨU LẦN ĐẦU.
   Tài khoản admin tạo ra có batDoiMatKhau = true (mật khẩu tạm gửi qua email). Cho tới khi đổi xong,
   Program.cs chặn mọi API khác bằng 403 { batDoiMatKhau: true }, nên màn hình này hiện ngay sau đăng nhập
   và cả khi tải lại trang. Đổi xong thì lấy lại thông tin tài khoản và vào ứng dụng. */
import { $, esc } from '../../core/dom.js';
import { invalid } from '../../core/modal.js';
import { toast } from '../../core/toast.js';
import { authApi } from '../../api/auth.js';
import { enter, logout } from '../../core/session.js';
import { passwordField, bindPasswordToggles } from '../../components/password-field.js';

/* params: { user: { hoTen } } */
export function render({ user } = {}) {
  const who = user && user.hoTen ? `<div class="auth-who">Xin chào, <b>${esc(user.hoTen)}</b>.</div>` : '';
  return `
  <form id="changeForm" class="login-card">
    <h2>Đổi mật khẩu lần đầu</h2>
    <p class="muted">Tài khoản của bạn đang dùng mật khẩu tạm thời. Hãy đặt mật khẩu mới trước khi sử dụng hệ thống.</p>
    ${who}
    ${passwordField({ id: 'c-cur', label: 'Mật khẩu hiện tại (mật khẩu tạm trong email)', autocomplete: 'current-password' })}
    ${passwordField({ id: 'c-new', label: 'Mật khẩu mới', autocomplete: 'new-password', hint: 'Tối thiểu 8 ký tự và khác mật khẩu hiện tại.' })}
    ${passwordField({ id: 'c-new2', label: 'Nhập lại mật khẩu mới', autocomplete: 'new-password' })}
    <p id="c-err" class="form-err" role="alert" hidden></p>
    <button class="btn-orange wide" id="c-btn" type="submit">Đổi mật khẩu</button>
    <div class="auth-links"><button type="button" class="link" id="c-logout">Đăng xuất</button></div>
  </form>`;
}

export function bind(slot) {
  bindPasswordToggles(slot);
  $('#c-logout', slot).addEventListener('click', logout);

  $('#changeForm', slot).addEventListener('submit', async e => {
    e.preventDefault();
    const cur = $('#c-cur'), p1 = $('#c-new'), p2 = $('#c-new2'), btn = $('#c-btn'), err = $('#c-err');
    err.hidden = true;

    let bad = false;
    if (!cur.value) { invalid(cur.closest('.field'), 'Nhập mật khẩu hiện tại'); bad = true; }
    if (p1.value.length < 8) { invalid(p1.closest('.field'), 'Mật khẩu mới phải có ít nhất 8 ký tự'); bad = true; }
    else if (p1.value === cur.value) { invalid(p1.closest('.field'), 'Mật khẩu mới phải khác mật khẩu hiện tại'); bad = true; }
    if (p1.value !== p2.value) { invalid(p2.closest('.field'), 'Mật khẩu xác nhận không khớp'); bad = true; }
    if (bad) return;

    btn.disabled = true; btn.textContent = 'Đang xử lý...';
    try {
      const r = await authApi.changePassword({ matKhauHienTai: cur.value, matKhauMoi: p1.value, xacNhanMatKhauMoi: p2.value });
      toast(r.thongBao);
      const me = await authApi.me();      // lấy lại thông tin, lúc này batDoiMatKhau = false
      await enter(me.nguoiDung);
    } catch (ex) {
      err.textContent = ex.message;
      err.hidden = false;
      btn.disabled = false; btn.textContent = 'Đổi mật khẩu';
    }
  });
}
