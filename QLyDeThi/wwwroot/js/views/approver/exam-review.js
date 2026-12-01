/* views/approver/exam-review.js - hộp thoại XEM XÉT một đề thi: xem nội dung rồi Duyệt hoặc Từ chối.
   openReview({ exam, subjectName, onDone, readonly })  - readonly = true chỉ xem (dùng ở Lịch sử duyệt).
   API: GET /api/Dethi/{id}/cau-hoi (DeThiCauHoiController.cs), GET /api/MaTranDe/de-thi/{id}, POST /api/Dethi/{id}/duyet | tu-choi
   Máy chủ: chỉ xử lý đề đang Pending thuộc môn mình được phân công; lý do từ chối bắt buộc, tối đa 500 ký tự. */
import { $, esc, ph } from '../../core/dom.js';
import { modal, closeModal, confirmBox, invalid } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { handleAuthError } from '../../core/session.js';
import { examsApi } from '../../api/exams.js';
import { statusBadge } from '../../components/badge.js';
import { examInfoHtml, examMatrixHtml, examQuestionsHtml } from '../../components/exam-content.js';

const MAX_REASON = 500;

export async function openReview({ exam, subjectName, onDone, readonly = false }) {
  const ov = modal(`<div class="empty">${ph('hourglass-medium')}<p>Đang tải đề thi...</p></div>`);
  ov.firstElementChild.classList.add('xwide');

  let qs = null, qErr = '', matrix = [];
  try { qs = await examsApi.questionsOf(exam.id); } catch (ex) { if (handleAuthError(ex)) return closeModal(ov); qErr = ex.message; }
  if (exam.cachTao === 'Random') { try { matrix = await examsApi.matrix(exam.id); } catch (ex) { if (handleAuthError(ex)) return closeModal(ov); } }

  const canJudge = !readonly && exam.trangThai === 'Pending';
  ov.firstElementChild.innerHTML = `<h2>${esc(exam.tieuDe)}</h2>
    <div class="meta">${statusBadge(exam.trangThai)}</div>
    ${exam.trangThai === 'Rejected' ? `<div class="hint-box"><b>Lý do từ chối:</b> ${esc(exam.lyDoTuChoi || 'Không ghi lý do')}</div>` : ''}
    ${examInfoHtml(exam, subjectName)}${examMatrixHtml(matrix)}${examQuestionsHtml(qs, qErr)}
    <div class="modal-foot">
      ${canJudge ? `<button class="btn-ghost sm" id="r-no">${ph('x')} Từ chối</button><button class="btn-orange sm" id="r-ok">${ph('check')} Duyệt đề</button>` : ''}
      <button class="btn-ghost" id="r-close">Đóng</button></div>`;

  const done = () => { closeModal(ov); onDone(); };
  $('#r-close', ov).onclick = () => closeModal(ov);
  if (!canJudge) return;

  $('#r-ok', ov).onclick = () => confirmBox(`Duyệt đề "${exam.tieuDe}"? Sau khi duyệt, Bộ khảo thí có thể xuất đề.`,
    async () => { if (await run(null, () => examsApi.approve(exam.id), 'Đã duyệt đề thi')) done(); }, 'Duyệt');
  $('#r-no', ov).onclick = () => rejectForm(exam, done);
}

/* Hộp nhập lý do từ chối */
function rejectForm(exam, done) {
  const ov = modal(`<h2>Từ chối đề thi</h2><p class="muted">${esc(exam.tieuDe)}</p>
    <div class="field"><label>Lý do từ chối (giáo viên sẽ thấy lý do này để sửa đề)</label><textarea id="x-reason" maxlength="${MAX_REASON}"></textarea>
      <small class="muted" id="x-count">0 / ${MAX_REASON}</small></div>
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="x-ok">Từ chối đề</button></div>`);
  const box = $('#x-reason', ov);
  box.oninput = () => { $('#x-count', ov).textContent = `${box.value.length} / ${MAX_REASON}`; };
  $('[data-close]', ov).onclick = () => closeModal(ov);
  $('#x-ok', ov).onclick = async e => {
    if (!box.value.trim()) return invalid(box.parentElement, 'Hãy nhập lý do từ chối');
    if (await run(e.currentTarget, () => examsApi.reject(exam.id, box.value.trim()), 'Đã từ chối đề thi')) { closeModal(ov); done(); }
  };
}
