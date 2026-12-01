/* views/auth/forgot.js - màn hình QUÊN MẬT KHẨU, 2 bước.
   Bước 1: nhập email -> POST /api/auth/forgot-password (server luôn báo thành công, không lộ email có tồn tại hay không).
   Bước 2: nhập mã OTP 6 số (hiệu lực 10 phút, sai 5 lần thì phải xin mã mới) + mật khẩu mới (tối thiểu 8 ký tự)
           -> POST /api/auth/reset-password. Thành công thì quay về Đăng nhập. */
import { $, esc, ph } from '../../core/dom.js';
import { invalid } from '../../core/modal.js';
import { toast } from '../../core/toast.js';
import { authApi } from '../../api/auth.js';
import { passwordField, bindPasswordToggles } from '../../components/password-field.js';
import { showAuthScreen } from './auth-shell.js';

const EMAIL_RE = /^\S+@\S+\.\S+$/;

/* params: { step: 1 | 2, email, message } */
export function render({ step = 1, email = '', message = '' } = {}) {
  if (step === 2) {
    return `
    <form id="resetForm" class="login-card">
      <h2>Nhập mã OTP</h2>
      <p class="form-ok">${esc(message)}</p>
      <div class="auth-who">Email: <b>${esc(email)}</b></div>
      <div class="field"><label for="f-otp">Mã OTP (6 chữ số)</label>
        <input id="f-otp" class="otp-input" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••" required></div>
      ${passwordField({ id: 'f-pass', label: 'Mật khẩu mới', autocomplete: 'new-password', hint: 'Tối thiểu 8 ký tự.' })}
      ${passwordField({ id: 'f-pass2', label: 'Nhập lại mật khẩu mới', autocomplete: 'new-password' })}
      <p id="f-err" class="form-err" role="alert" hidden></p>
      <button class="btn-orange wide" id="f-btn" type="submit">Đặt lại mật khẩu</button>
      <div class="auth-links">
        <button type="button" class="link" id="f-resend">Gửi lại mã</button>
        <button type="button" class="link" id="f-back">${ph('arrow-left')} Quay lại đăng nhập</button>
      </div>
    </form>`;
  }
  return `
  <form id="emailForm" class="login-card">
    <h2>Quên mật khẩu</h2>
    <p class="muted">Nhập email của tài khoản. Hệ thống sẽ gửi mã OTP gồm 6 chữ số để bạn đặt lại mật khẩu.</p>
    <div class="field"><label for="f-email">Email</label><input id="f-email" type="email" autocomplete="email" value="${esc(email)}" required></div>
    <p id="f-err" class="form-err" role="alert" hidden></p>
    <button class="btn-orange wide" id="f-btn" type="submit">Gửi mã OTP</button>
    <div class="auth-links"><button type="button" class="link" id="f-back">${ph('arrow-left')} Quay lại đăng nhập</button></div>
  </form>`;
}

export function bind(slot, params = {}) {
  bindPasswordToggles(slot);
  $('#f-back', slot).addEventListener('click', () => showAuthScreen('login'));
  const showError = msg => { const e = $('#f-err', slot); e.textContent = msg; e.hidden = false; };

  /* ---- Bước 1: gửi OTP ---- */
  const emailForm = $('#emailForm', slot);
  if (emailForm) {
    emailForm.addEventListener('submit', async e => {
      e.preventDefault();
      const input = $('#f-email'), btn = $('#f-btn');
      const email = input.value.trim();
      if (!EMAIL_RE.test(email)) return invalid(input.parentElement, 'Nhập email hợp lệ');

      btn.disabled = true; btn.textContent = 'Đang gửi...';
      try {
        const r = await authApi.forgotPassword(email);
        toast(r.thongBao || 'Đã gửi mã OTP', 'info');
        showAuthScreen('forgot', { step: 2, email, message: r.thongBao });
      } catch (ex) {
        showError(ex.message);
        toast(ex.message, 'error');
        btn.disabled = false; btn.textContent = 'Gửi mã OTP';
      }
    });
    return;
  }

  /* ---- Bước 2: OTP + mật khẩu mới ---- */
  const email = params.email;

  $('#f-otp', slot).addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });

  $('#f-resend', slot).addEventListener('click', async e => {
    e.currentTarget.disabled = true;
    try { toast((await authApi.forgotPassword(email)).thongBao); }
    catch (ex) { showError(ex.message); }
    finally { e.currentTarget.disabled = false; }
  });

  $('#resetForm', slot).addEventListener('submit', async e => {
    e.preventDefault();
    const otp = $('#f-otp'), p1 = $('#f-pass'), p2 = $('#f-pass2'), btn = $('#f-btn');
    let bad = false;
    if (!/^\d{6}$/.test(otp.value)) { invalid(otp.parentElement, 'Mã OTP gồm đúng 6 chữ số'); bad = true; }
    if (p1.value.length < 8) { invalid(p1.closest('.field'), 'Mật khẩu mới phải có ít nhất 8 ký tự'); bad = true; }
    if (p1.value !== p2.value) { invalid(p2.closest('.field'), 'Mật khẩu xác nhận không khớp'); bad = true; }
    if (bad) return;

    btn.disabled = true; btn.textContent = 'Đang xử lý...';
    try {
      const r = await authApi.resetPassword({ email, maOtp: otp.value, matKhauMoi: p1.value, xacNhanMatKhauMoi: p2.value });
      toast(r.thongBao || 'Đặt lại mật khẩu thành công');
      showAuthScreen('login', { message: r.thongBao, kind: 'ok' });
    } catch (ex) {
      showError(ex.message);
      toast(ex.message, 'error');
      btn.disabled = false; btn.textContent = 'Đặt lại mật khẩu';
    }
  });
}
