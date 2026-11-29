/* components/badge.js - huy hiệu trạng thái đề thi và các nhãn nhỏ */
import { STATUS } from '../config/enums.js';

export const statusBadge = st => {
  const s = STATUS[st] || { label: st, css: 'draft' };
  return `<span class="status ${s.css}">${s.label}</span>`;
};

/* Độ khó câu hỏi (1 dễ, 2 trung bình, 3 khó) và loại câu hỏi */
import { DIFFICULTY, QUESTION_TYPE } from '../config/enums.js';
export const difficultyBadge = d => {
  const x = DIFFICULTY[d];
  return x ? `<span class="badge ${x.css}">${x.label}</span>` : `<span class="badge">${d}</span>`;
};
export const typeLabel = t => QUESTION_TYPE[t] || t;
