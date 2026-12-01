/* components/exam-content.js - HIỂN THỊ nội dung một đề thi (thông tin, ma trận, các câu hỏi kèm đáp án).
   Dùng chung cho giáo viên (views/teacher/exam-detail.js) và trưởng bộ môn (views/approver/exam-review.js). */
import { esc, ph } from '../core/dom.js';
import { fmtDate, fmtNum } from '../core/format.js';
import { CREATE_MODE } from '../config/enums.js';
import { difficultyBadge, typeLabel } from './badge.js';

/* Ô thông tin: môn, cách tạo, thời gian, tổng điểm, ngày tạo, ngày duyệt */
export const examInfoHtml = (exam, subjectName) => `<div class="info-grid">
  <div><small>Môn học</small>${esc(subjectName(exam.monHocId))}</div><div><small>Cách tạo</small>${CREATE_MODE[exam.cachTao] || esc(exam.cachTao)}</div>
  <div><small>Thời gian</small>${exam.thoiGianLam} phút</div><div><small>Tổng điểm</small>${fmtNum(exam.tongDiem)}</div>
  <div><small>Ngày tạo</small>${fmtDate(exam.ngayTao)}</div>${exam.ngayDuyet ? `<div><small>Ngày xử lý</small>${fmtDate(exam.ngayDuyet)}</div>` : ''}</div>`;

/* Ma trận đề (chỉ đề ngẫu nhiên có) */
export const examMatrixHtml = matrix => (matrix && matrix.length
  ? `<h4>Ma trận đề</h4><ul>${matrix.map(m => `<li>${esc(m.tenChuong)} · ${typeLabel(m.loaiCauHoi)} · ${difficultyBadge(m.doKho)} — ${m.soLuong} câu × ${fmtNum(m.diemMoiCau)} điểm</li>`).join('')}</ul>` : '');

/* Danh sách câu hỏi. qs = null nghĩa là không tải được, khi đó hiện lời báo lỗi qErr */
export const examQuestionsHtml = (qs, qErr = '') => `<h4>Câu hỏi trong đề ${qs ? `(${qs.length})` : ''}</h4>` + (qs
  ? (qs.length ? qs.map(q => `<div class="q-line"><b>Câu ${q.thuTu}</b> (${fmtNum(q.diem)} điểm) · ${typeLabel(q.loaiCauHoi)} · ${difficultyBadge(q.doKho)} · <span class="muted">${esc(q.tenChuong)}</span>
      <div>${esc(q.noiDung).replace(/\n/g, '<br>')}</div>
      ${q.loaiCauHoi === 'MultipleChoice'
        ? q.dapAn.map(a => `<div class="opt ${a.laDapAnDung ? 'right' : ''}">${a.laDapAnDung ? ph('check') + ' ' : ph('circle') + ' '}${esc(a.noiDung)}</div>`).join('')
        : (q.dapAnMau ? `<div class="opt">Đáp án mẫu: ${esc(q.dapAnMau)}</div>` : '') + q.dapAn.map(a => `<div class="opt">• ${esc(a.noiDung)} (${fmtNum(a.diem)} điểm)</div>`).join('')}</div>`).join('')
    : '<p class="muted">Đề chưa có câu hỏi nào.</p>')
  : `<p class="bad">${esc(qErr)}</p>`);
