/* views/auth/auth-shell.js - khung chung của các màn hình xác thực.
   Phần bên trái (giới thiệu) luôn giữ nguyên, phần bên phải đổi theo màn hình:
     'login'  -> login.js            Đăng nhập
     'forgot' -> forgot.js           Quên mật khẩu (2 bước: email, rồi OTP + mật khẩu mới)
     'change' -> change-password.js  Đổi mật khẩu lần đầu
   Mỗi màn hình xuất ra render(params) trả HTML và bind(slot, params) gắn sự kiện. */
import { $ } from '../../core/dom.js';
import * as login from './login.js';
import * as forgot from './forgot.js';
import * as change from './change-password.js';

const SCREENS = { login, forgot, change };

const HERO = `
  <div class="login-hero">
    <div class="logo"><div class="logo-icon">E</div><div><h2>ExamManager</h2><span>HỆ THỐNG QUẢN LÝ ĐỀ THI</span></div></div>
    <span class="hero-chip">Dành cho nhà trường</span>
    <h1><mark>Quản lý đề thi</mark> cho mọi vai trò</h1>
    <p class="hero-sub">Mỗi người một giao diện riêng: quản trị, soạn đề, duyệt đề và xuất đề, tất cả trong một hệ thống.</p>
  </div>`;

/* Dựng phần giới thiệu và chỗ chứa màn hình xác thực (gọi một lần ở main.js) */
export function mountAuth() {
  $('#login').innerHTML = HERO + '<div class="auth-slot" id="authSlot"></div>';
}

export function showAuthScreen(name, params = {}) {
  $('#app').hidden = true;
  $('#login').hidden = false;
  document.documentElement.removeAttribute('data-role');

  const slot = $('#authSlot');
  slot.innerHTML = SCREENS[name].render(params);
  SCREENS[name].bind(slot, params);

  const first = slot.querySelector('input:not([readonly])');
  if (first) first.focus();
}
