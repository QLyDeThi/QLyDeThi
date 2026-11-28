/* views/auth/login.js - màn hình ĐĂNG NHẬP (dùng chung mọi vai trò).
   Server kiểm tra mật khẩu và tài khoản bị khóa, trả về người dùng; session.enter() mở giao diện theo vai trò
   (hoặc màn hình đổi mật khẩu nếu batDoiMatKhau = true). */
import { $, esc } from '../../core/dom.js';
import { authApi } from '../../api/auth.js';
import { enter } from '../../core/session.js';
import { passwordField, bindPasswordToggles } from '../../components/password-field.js';
import { showAuthScreen } from './auth-shell.js';

/* params: { message, kind }  kind = 'ok' (thông báo thành công, ví dụ vừa đặt lại mật khẩu) hoặc 'error' */
export function render({ message, kind } = {}) {
  const note = message
    ? `<p id="l-note" class="${kind === 'ok' ? 'form-ok' : 'form-err'}" role="status">${esc(message)}</p>` : '';
  return `
  <form id="loginForm" class="login-card">
    <h2>Đăng nhập</h2>
    <p class="muted">Dùng tài khoản được cấp trong hệ thống. Giao diện sẽ tự mở theo vai trò của bạn.</p>
    <div class="role-hint"><span>🛡️ Quản trị viên</span><span>✏️ Giáo viên</span><span>✅ Trưởng bộ môn</span><span>🖨️ Bộ khảo thí</span></div>
    <div class="field"><label for="l-user">Tên đăng nhập</label><input id="l-user" autocomplete="username" required></div>
    ${passwordField({ id: 'l-pass', label: 'Mật khẩu', autocomplete: 'current-password' })}
    ${note}
    <p id="l-err" class="form-err" role="alert" hidden></p>
    <button class="btn-orange wide" id="l-btn" type="submit">Đăng nhập</button>
    <div class="auth-links"><button type="button" class="link" id="l-forgot">Quên mật khẩu?</button></div>
  </form>`;
}

export function bind(slot) {
  bindPasswordToggles(slot);
  $('#l-forgot', slot).addEventListener('click', () => showAuthScreen('forgot', { step: 1 }));

  $('#loginForm', slot).addEventListener('submit', async e => {
    e.preventDefault();
    const user = $('#l-user'), pass = $('#l-pass'), err = $('#l-err'), card = $('#loginForm'), btn = $('#l-btn');

    const fail = msg => {
      const note = $('#l-note'); if (note) note.hidden = true;
      err.textContent = msg;
      err.hidden = false;
      card.classList.remove('shake');
      void card.offsetWidth;          // chạy lại hoạt ảnh rung
      card.classList.add('shake');
    };

    btn.disabled = true;
    btn.textContent = 'Đang đăng nhập...';
    try {
      const res = await authApi.login(user.value.trim(), pass.value);
      err.hidden = true;
      await enter(res.nguoiDung);
    } catch (ex) {
      fail(ex.message);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Đăng nhập';
    }
  });
}
