/* layout/sidebar.js - thanh bên trái: menu theo vai trò, số huy hiệu, thẻ tiến độ, người dùng */
import { $ } from '../core/dom.js';
import { S } from '../core/state.js';
import { ROLES } from '../config/roles.js';

export function renderSidebar() {
  const u = S.user, R = ROLES[u.role];
  document.documentElement.dataset.role = u.role;   // CSS đổi màu theo vai trò (theme/roles.css)

  $('#menu').innerHTML = R.menu.map((m, i) => {
    const n = S.badges[m[0]];
    return `<a href="#" class="menu-item ${m[0] === S.page ? 'active' : ''}" data-go="${m[0]}" style="--i:${i}">
      <span>${m[1]}</span> ${m[2]}${n ? `<em class="pill warn">${n}</em>` : ''}</a>`;
  }).join('');

  $('#roleTag').textContent = R.name.toUpperCase();
  $('#whoName').textContent = u.fullName;
  $('#whoRole').textContent = R.name;
  $('#avatar').textContent = $('#topAvatar').textContent = u.fullName.split(' ').pop()[0];

  const card = $('#sideCard');
  card.innerHTML = S.sideCard;
  card.hidden = !S.sideCard;
}
