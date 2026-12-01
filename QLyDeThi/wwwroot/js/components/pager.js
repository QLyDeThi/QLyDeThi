/* components/pager.js - phân trang ở trình duyệt. pager(trang, tổng số trang) -> HTML; nút có data-page. */
import { ph } from '../core/dom.js';

export function pager(page, pages) {
  if (pages <= 1) return '';
  const btn = (p, label, off) => `<button class="btn-ghost sm" data-page="${p}" ${off ? 'disabled' : ''}>${label}</button>`;
  return `<div class="pager">${btn(page - 1, `${ph('caret-left')} Trước`, page <= 1)}<span>Trang ${page} / ${pages}</span>${btn(page + 1, `Sau ${ph('caret-right')}`, page >= pages)}</div>`;
}
