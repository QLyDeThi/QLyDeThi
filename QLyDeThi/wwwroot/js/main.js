/* main.js - điểm vào duy nhất. Chỉ nối các phần lại với nhau, không chứa logic màn hình. */
import { initTheme } from './core/theme.js?v=6';
import { bindNavigation } from './core/router.js';
import { bindKeys } from './core/keys.js';
import { enter, showLogin, bindLogout } from './core/session.js';
import { bindTopbar } from './layout/topbar.js?v=11';
import { mountAuth } from './views/auth/auth-shell.js';
import { authApi } from './api/auth.js';
import { bindRipples } from './core/motion.js';

initTheme();
mountAuth();
bindNavigation();
bindTopbar();
bindKeys();
bindLogout();
bindRipples();

/* Khi tải trang: cookie còn hạn thì vào thẳng (nếu phải đổi mật khẩu lần đầu thì enter() sẽ mở màn hình đổi mật khẩu),
   không thì hiện màn hình đăng nhập. Máy chủ chưa chạy thì báo rõ lý do. */
authApi.me()
  .then(r => enter(r.nguoiDung))
  .catch(ex => showLogin(ex.status === 0 ? ex.message : undefined));
