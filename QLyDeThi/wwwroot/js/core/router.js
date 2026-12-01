/* core/router.js - chuyển màn hình mượt, không nháy skeleton khi tải nhanh.
   Một màn hình (views/...) là module xuất ra:
     load()          tùy chọn - gọi API lấy dữ liệu trước khi vẽ (cũng cập nhật S.badges, S.notifications, S.sideCard)
     render()        bắt buộc - trả về chuỗi HTML
     bind(root)      tùy chọn - gắn sự kiện sau khi vẽ                                   */
import { $, $$, esc, ph, countUp } from './dom.js';
import { S } from './state.js';
import { ROLES, TITLES } from '../config/roles.js';
import { renderSidebar, highlightSidebar } from '../layout/sidebar.js';
import { renderTopbar } from '../layout/topbar.js?v=11';
import { loadView } from '../views/registry.js';
import { handleAuthError } from './session.js';
import { skeletonHtml } from './motion.js';

let ticket = 0;       // chống vẽ chồng khi bấm chuyển trang liên tục
let loadingPage = ''; // chống bấm đúp cùng một trang khi đang tải

export async function render() {
  if (!S.user) return;
  const role = S.user.role;
  if (!ROLES[role].menu.some(m => m[0] === S.page)) S.page = 'home';

  const my = ++ticket;
  loadingPage = S.page;
  const view = $('#view');

  /* Cập nhật nhẹ tiêu đề và mục đang chọn ngay lập tức, không dựng lại toàn bộ DOM sidebar/topbar 2 lần */
  highlightSidebar(S.page);
  const T = TITLES[S.page] || TITLES.home;
  $('#pageTitle').textContent = S.page === 'home' ? ROLES[role].name + ' · Tổng quan' : T[0];
  $('#pageSub').textContent = T[1];

  /* Chỉ hiện skeleton nếu tải lâu hơn 160ms để tránh chớp nháy "load 2 lần" trên mạng nhanh */
  const skTimer = setTimeout(() => {
    if (my === ticket) view.innerHTML = skeletonHtml(S.page);
  }, 160);

  let mod;
  try {
    mod = await loadView(role, S.page);
    if (mod.load) await mod.load();
  } catch (ex) {
    clearTimeout(skTimer);
    if (my !== ticket) return;
    loadingPage = '';
    if (handleAuthError(ex)) return;
    view.innerHTML = `<div class="page"><div class="panel"><div class="empty">${ph('warning')}<p>${esc(ex.message)}</p></div></div></div>`;
    return;
  }
  clearTimeout(skTimer);
  if (my !== ticket) return;
  loadingPage = '';

  renderSidebar();
  renderTopbar();
  view.innerHTML = `<div class="page">${mod.render({ role, page: S.page })}</div>`;
  $$('.stagger,.list,.tiles,.timeline,.flow,tbody', view).forEach(g =>
    [...g.children].forEach((el, i) => el.style.setProperty('--i', i))
  );
  if (mod.bind) mod.bind(view);
  if (S.pendingSearch) {
    const q = S.pendingSearch;
    S.pendingSearch = '';
    const inp = $('input[type="search"]', view);
    if (inp) {
      inp.value = q;
      inp.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }
  $$('[data-n]', view).forEach(el => countUp(el, +el.dataset.n, +(el.dataset.pad || 0)));
  $('#globalSearch').value = '';
  $('#searchWrap')?.classList.remove('open');
  $('#sidebar').classList.remove('open');
  window.scrollTo({ top: 0 });
}

export function go(page) {
  if (loadingPage === page) return;
  S.page = page;
  return render();
}

/* Mọi phần tử có data-go="khóa-màn-hình" đều bấm để chuyển trang */
export function bindNavigation() {
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); go(g.dataset.go); }
  });
}
