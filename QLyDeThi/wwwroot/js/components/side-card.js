/* components/side-card.js - thẻ tiến độ ở cuối thanh bên trái (thanh phần trăm).
   Mỗi trang Tổng quan tự tính a / b từ dữ liệu thật rồi gán vào S.sideCard; để rỗng thì thẻ ẩn. */
import { esc } from '../core/dom.js';

export const meterCard = (title, a, b, note) => {
  const pct = b ? Math.round((a / b) * 100) : 0;
  return `<b>${esc(title)}</b><p>${a} / ${b} <span>(${pct}%)</span></p><div class="meter"><i style="--w:${pct}%"></i></div><small>${esc(note)}</small>`;
};
