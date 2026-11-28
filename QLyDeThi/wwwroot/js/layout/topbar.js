/* layout/topbar.js - thanh trên cùng: tiêu đề, tìm kiếm, đổi giao diện, chuông thông báo */
import { $, $$, esc } from '../core/dom.js';
import { S } from '../core/state.js';
import { ROLES, TITLES } from '../config/roles.js';
import { toggleTheme } from '../core/theme.js';
import { toast } from '../core/toast.js';

/* Vẽ phần phụ thuộc người dùng / màn hình hiện tại */
export function renderTopbar() {
  const R = ROLES[S.user.role];
  const T = TITLES[S.page] || TITLES.home;
  $('#pageTitle').textContent = S.page === 'home' ? R.name + ' · Tổng quan' : T[0];
  $('#pageSub').textContent = T[1];

  const n = S.notifications;
  $('#bellMenu').innerHTML =
    `<div class="dd-head"><b>Thông báo</b><button class="link" id="readAll">Đánh dấu đã đọc</button></div>` +
    (n.length
      ? n.map(x => `<div class="dd-item ${S.readAll ? '' : 'unread'}"><span class="dd-ico ${x.c}">${x.ico}</span>
          <div><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></div></div>`).join('')
      : '<div class="dd-item"><small>Không có thông báo mới</small></div>');
  const dot = $('#bellDot');
  dot.textContent = n.length;
  dot.classList.toggle('hide', !n.length || S.readAll);
}

/* Gắn sự kiện một lần khi khởi động */
export function bindTopbar() {
  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#bellBtn').addEventListener('click', () => $('.dropdown').classList.toggle('open'));
  $('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

  document.addEventListener('click', e => {
    if (e.target.id === 'readAll') {
      S.readAll = true;
      $('#bellDot').classList.add('hide');
      $$('.dd-item').forEach(i => i.classList.remove('unread'));
      toast('Đã đánh dấu đã đọc');
    }
    if (!e.target.closest('.dropdown')) $('.dropdown').classList.remove('open');
  });

  /* Ô tìm kiếm lọc nhanh các dòng đang hiện trên màn hình */
  $('#globalSearch').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    $$('#view tbody tr, #view .item, #view .queue').forEach(el => { el.hidden = q && !el.textContent.toLowerCase().includes(q); });
  });
}
