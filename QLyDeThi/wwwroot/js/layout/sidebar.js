/* layout/sidebar.js - thanh bên trái: menu theo vai trò, số huy hiệu, thẻ tiến độ, người dùng */
import { $, $$ } from '../core/dom.js';
import { S } from '../core/state.js';
import { ROLES } from '../config/roles.js';

let lastMenuKey = '';

export function highlightSidebar(page = S.page) {
  $$('#menu .menu-item').forEach(a => a.classList.toggle('active', a.dataset.go === page));
}

export function renderSidebar() {
  const u = S.user, R = ROLES[u.role];
  document.documentElement.dataset.role = u.role;   // CSS đổi màu theo vai trò (theme/roles.css)

  const badgeKey = R.menu.map(m => `${m[0]}:${S.badges[m[0]] || 0}`).join('|');
  const menuKey = `${u.role}|${badgeKey}`;

  if (menuKey !== lastMenuKey) {
    lastMenuKey = menuKey;
    $('#menu').innerHTML = R.menu.map((m, i) => {
      const n = S.badges[m[0]];
      return `<a href="#" class="menu-item ${m[0] === S.page ? 'active' : ''}" data-go="${m[0]}" style="--i:${i}">
        <span>${m[1]}</span> ${m[2]}${n ? `<em class="pill warn">${n}</em>` : ''}</a>`;
    }).join('');
  } else {
    highlightSidebar(S.page);
  }

  $('#roleTag').textContent = R.name.toUpperCase();
  $('#whoName').textContent = u.fullName;
  $('#whoRole').textContent = R.name;
  $('#avatar').textContent = $('#topAvatar').textContent = u.fullName.split(' ').pop()[0];

  const card = $('#sideCard');
  if (card.innerHTML !== (S.sideCard || '')) card.innerHTML = S.sideCard || '';
  card.hidden = !S.sideCard;
}
