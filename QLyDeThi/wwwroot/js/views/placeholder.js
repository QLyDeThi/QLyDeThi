/* views/placeholder.js - màn hình tạm cho mục menu chưa được làm.
   Khi làm xong một màn hình thật, đăng ký nó trong registry.js là placeholder tự biến mất. */
import { esc, ph } from '../core/dom.js';
import { TITLES } from '../config/roles.js';

export function render({ page }) {
  const title = (TITLES[page] || [page])[0];
  return `<div class="panel"><div class="empty">${ph('wrench')}<p><b>${esc(title)}</b> sẽ được làm ở bước tiếp theo.</p></div></div>`;
}
