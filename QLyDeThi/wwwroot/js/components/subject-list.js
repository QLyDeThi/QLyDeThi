/* components/subject-list.js - khung "Môn tôi phụ trách": mã môn, tên môn và vài con số đi kèm.
   subjectList(mine, counts) - mine: kết quả assignApi.mine() [{ monHocId, maMon, tenMon }]
   counts: (monHocId) => [[số, 'nhãn'], ...] cho từng môn (không bắt buộc) */
import { esc } from '../core/dom.js';
import { empty } from './panel.js';

export function subjectList(mine, counts = () => []) {
  if (!mine.length) return empty('Bạn chưa được phân công môn nào. Hãy liên hệ quản trị viên.');
  return `<div class="subject-grid">${[...mine].sort((a, b) => a.tenMon.localeCompare(b.tenMon)).map(m => `<div class="subject-card">
    <span class="code">${esc(m.maMon)}</span><b>${esc(m.tenMon)}</b>
    <small>${counts(m.monHocId).map(([n, label]) => `${n} ${label}`).join(' · ')}</small></div>`).join('')}</div>`;
}
