/* components/stat-card.js - thẻ thống kê (số lớn + nhãn + ghi chú) */
import { esc } from '../core/dom.js';

/* s = { ico, c: 'purple'|'blue'|'orange'|'green', label, n, note, alert? }
   alert: chữ đỏ nhỏ ở góc thẻ khi cần chú ý (ví dụ "Cần xử lý") */
export const statCard = (i, s) => `<div class="stat-card" style="--i:${i}">
  <div class="stat-top"><div class="stat-icon ${s.c}">${s.ico}</div>${s.alert ? `<span class="trend down">${esc(s.alert)}</span>` : ''}</div>
  <div class="stat-label">${esc(s.label)}</div><div class="stat-number" data-n="${s.n}">0</div><div class="stat-note">${esc(s.note)}</div></div>`;

export const statsRow = list => `<div class="stats-grid">${list.map((s, i) => statCard(i, s)).join('')}</div>`;
