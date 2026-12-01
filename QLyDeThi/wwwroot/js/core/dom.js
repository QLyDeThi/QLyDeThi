/* core/dom.js - hàm tiện ích thao tác DOM, dùng ở mọi nơi */
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/* Chống chèn mã HTML khi in dữ liệu người dùng nhập vào giao diện */
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* Icon Phosphor chuẩn, dùng chung toàn website */
export const ph = (name, cls = '') => `<i class="ph ph-${name}${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;

/* Đếm số chạy từ 0 đến giá trị cuối (dùng cho thẻ thống kê: <b data-n="12">) */
export function countUp(el, to, pad = 0) {
  const t0 = performance.now(), dur = 800;
  const step = t => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))).padStart(pad, '0');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
