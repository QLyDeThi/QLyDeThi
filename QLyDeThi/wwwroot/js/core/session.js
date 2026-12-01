/* core/session.js - vào ứng dụng sau đăng nhập, quay về đăng nhập, đăng xuất, xử lý lỗi phiên.
   Có 3 trạng thái:
     1) chưa đăng nhập          -> màn hình Đăng nhập
     2) đăng nhập, phải đổi mật khẩu lần đầu (batDoiMatKhau) -> màn hình Đổi mật khẩu
     3) đăng nhập bình thường   -> khung ứng dụng theo vai trò */
import { $ } from './dom.js';
import { S } from './state.js';
import { ROLE_MAP } from '../config/roles.js';
import { authApi } from '../api/auth.js';
import { render } from './router.js';
import { showAuthScreen } from '../views/auth/auth-shell.js';
import { playAppEnter } from './motion.js';
import { toast } from './toast.js';

/* Hiện màn hình đăng nhập. kind: 'error' (mặc định) hoặc 'ok' (thông báo thành công) */
export function showLogin(message, kind = 'error') {
  S.user = null;
  showAuthScreen('login', { message, kind });
}

export function showChangePassword(user) {
  S.user = null;
  showAuthScreen('change', { user });
}

/* Dùng cho mọi chỗ gọi API. Trả true nếu lỗi đã được xử lý (hết phiên, hoặc phải đổi mật khẩu) */
export function handleAuthError(ex) {
  if (ex.status === 401 && S.user) {
    const msg = 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.';
    showLogin(msg);
    toast(msg, 'warn');
    return true;
  }
  if (ex.status === 403 && ex.batDoiMatKhau) {
    const u = S.user;
    showChangePassword(u ? { hoTen: u.fullName } : {});
    return true;
  }
  return false;
}

/* u = NguoiDungDTO do server trả về (id, tenDangNhap, hoTen, vaiTro, batDoiMatKhau...) */
export async function enter(u) {
  if (u.batDoiMatKhau === true) return showChangePassword(u);

  const role = ROLE_MAP[u.vaiTro];
  if (!role) return showLogin('Vai trò "' + u.vaiTro + '" chưa được hỗ trợ trên giao diện.');

  S.user = { id: u.id, username: u.tenDangNhap, fullName: u.hoTen, email: u.email, role };
  S.page = 'home';
  S.readAll = false;
  S.badges = {};
  S.notifications = [];
  S.sideCard = '';

  $('#login').hidden = true;
  const app = $('#app');
  app.hidden = false;
  playAppEnter(app);
  await render();
}

export async function logout() {
  try { await authApi.logout(); } catch (_) { }
  showLogin();
  toast('Đã đăng xuất tài khoản', 'info');
}

export function bindLogout() {
  $('#logout').onclick = logout;
}
