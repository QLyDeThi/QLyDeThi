/* core/keys.js - phím tắt toàn cục: "/" tìm kiếm, Esc đóng hộp thoại/menu */
import { $, $$ } from './dom.js';
import { S } from './state.js';
import { closeTop } from './modal.js';

export function bindKeys() {
  document.addEventListener('keydown', e => {
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName);
    if (e.key === '/' && !typing && S.user) { e.preventDefault(); $('#globalSearch').focus(); }
    if (e.key === 'Escape') {
      closeTop();
      $$('.dropdown.open, .search-wrap.open').forEach(d => d.classList.remove('open'));
      $('#sidebar').classList.remove('open');
    }
  });
}
