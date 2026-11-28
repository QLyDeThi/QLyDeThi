/* components/badge.js - huy hiệu trạng thái đề thi và các nhãn nhỏ */
import { STATUS } from '../config/enums.js';

export const statusBadge = st => {
  const s = STATUS[st] || { label: st, css: 'draft' };
  return `<span class="status ${s.css}">${s.label}</span>`;
};
