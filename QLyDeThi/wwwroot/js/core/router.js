/* core/router.js - chuyển màn hình. Không biết màn hình làm gì, chỉ:
   1) vẽ lại sidebar + topbar,  2) nạp file màn hình qua views/registry.js,  3) vẽ vào #view.
   Một màn hình (views/...) là module xuất ra:
     load()          tùy chọn - gọi API lấy dữ liệu trước khi vẽ (cũng cập nhật S.badges, S.notifications, S.sideCard)
     render()        bắt buộc - trả về chuỗi HTML
     bind(root)      tùy chọn - gắn sự kiện sau khi vẽ                                   */
import { $, $$, esc, countUp } from './dom.js';
import { S } from './state.js';
import { ROLES } from '../config/roles.js';
import { renderSidebar } from '../layout/sidebar.js';
import { renderTopbar } from '../layout/topbar.js';
import { loadView } from '../views/registry.js';
import { handleAuthError } from './session.js';

let ticket = 0;   // chống vẽ chồng khi bấm chuyển trang liên tục

export async function render() {
  if (!S.user) return;
  const role = S.user.role;
  if (!ROLES[role].menu.some(m => m[0] === S.page)) S.page = 'home';

  const my = ++ticket;
  const view = $('#view');
  renderSidebar();
  renderTopbar();
  view.innerHTML = '<div class="page"><div class="panel"><div class="empty">⏳<p>Đang tải dữ liệu...</p></div></div></div>';

  const mod = await loadView(role, S.page);
  try {
    if (mod.load) await mod.load();
  } catch (ex) {
    if (my !== ticket) return;
    if (handleAuthError(ex)) return;
    view.innerHTML = `<div class="page"><div class="panel"><div class="empty">⚠️<p>${esc(ex.message)}</p></div></div></div>`;
    return;
  }
  if (my !== ticket) return;

  renderSidebar();   // vẽ lại vì load() có thể đã cập nhật số trên menu / thẻ tiến độ
  renderTopbar();
  view.innerHTML = `<div class="page">${mod.render({ role, page: S.page })}</div>`;
  $$('.stagger,.list,.tiles', view).forEach(g => [...g.children].forEach((el, i) => el.style.setProperty('--i', i)));
  if (mod.bind) mod.bind(view);
  $$('[data-n]', view).forEach(el => countUp(el, +el.dataset.n, +(el.dataset.pad || 0)));
  $('#globalSearch').value = '';
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top: 0 });
}

export function go(page) { S.page = page; return render(); }

/* Mọi phần tử có data-go="khóa-màn-hình" đều bấm để chuyển trang */
export function bindNavigation() {
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go(g.dataset.go); }
  });
}
