/* views/auth/login.js - màn hình ĐĂNG NHẬP (dùng chung mọi vai trò).
   Server kiểm tra mật khẩu và tài khoản bị khóa, trả về người dùng; session.enter() mở giao diện theo vai trò
   (hoặc màn hình đổi mật khẩu nếu batDoiMatKhau = true). */
import { $, esc } from '../../core/dom.js';
import { authApi } from '../../api/auth.js';
import { enter } from '../../core/session.js';
import { toast } from '../../core/toast.js';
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
      if (res.nguoiDung?.batDoiMatKhau === true) {
        toast('Vui lòng đổi mật khẩu lần đầu trước khi sử dụng', 'info');
      } else {
        const who = res.nguoiDung?.hoTen || res.nguoiDung?.tenDangNhap || '';
        toast(who ? `Đăng nhập thành công! Xin chào ${who}` : 'Đăng nhập thành công!');
      }
    } catch (ex) {
      fail(ex.message);
      toast(ex.message || 'Đăng nhập thất bại', 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Đăng nhập';
    }
  });
}
