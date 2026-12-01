/* views/teacher/exam-detail.js - hộp thoại CHI TIẾT một đề thi của giáo viên và các thao tác:
   gửi duyệt, sửa thông tin, sửa danh sách câu (đề thủ công), sinh lại đề (đề ngẫu nhiên), xóa (chỉ bản nháp).
   Quy tắc máy chủ: sửa / gửi duyệt khi Bản nháp hoặc Bị từ chối; xóa chỉ khi Bản nháp; không đổi môn / cách tạo / tổng điểm
   khi đề đã có câu hỏi (nên form sửa chỉ cho đổi tiêu đề và thời gian).
   Câu hỏi trong đề lấy từ GET /api/Dethi/{id}/cau-hoi (DeThiCauHoiController.cs). */
import { $, esc, ph } from '../../core/dom.js';
import { toast } from '../../core/toast.js';
import { modal, closeModal, confirmBox, invalid } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { handleAuthError } from '../../core/session.js';
import { examsApi } from '../../api/exams.js';
import { questionsApi } from '../../api/questions.js';
import { chaptersApi } from '../../api/chapters.js';
import { statusBadge } from '../../components/badge.js';
import { examInfoHtml, examMatrixHtml, examQuestionsHtml } from '../../components/exam-content.js';
import { questionPicker } from '../../components/question-picker.js';

export const canEdit = e => e.trangThai === 'Draft' || e.trangThai === 'Rejected';

export async function openExamDetail({ exam, subjectName, onDone }) {
  const ov = modal(`<div class="empty">${ph('hourglass-medium')}<p>Đang tải đề thi...</p></div>`);
  ov.firstElementChild.classList.add('xwide');

  let qs = null, qErr = '', matrix = [];
  try { qs = await examsApi.questionsOf(exam.id); } catch (ex) { if (handleAuthError(ex)) return closeModal(ov); qErr = ex.message; }
  if (exam.cachTao === 'Random') { try { matrix = await examsApi.matrix(exam.id); } catch (ex) { if (handleAuthError(ex)) return closeModal(ov); } }

  const editable = canEdit(exam);

  const act = (id, label, cls = 'btn-ghost sm') => `<button class="${cls}" id="${id}">${label}</button>`;
  ov.firstElementChild.innerHTML = `<h2>${esc(exam.tieuDe)}</h2>
    <div class="meta">${statusBadge(exam.trangThai)}</div>
    ${exam.trangThai === 'Rejected' ? `<div class="hint-box"><b>Lý do từ chối:</b> ${esc(exam.lyDoTuChoi || 'Không ghi lý do')}</div>` : ''}
    ${examInfoHtml(exam, subjectName)}${examMatrixHtml(matrix)}${examQuestionsHtml(qs, qErr)}
    <div class="modal-foot">
      ${exam.trangThai === 'Draft' ? act('d-del', `${ph('trash')} Xóa đề`) : ''}
      ${editable ? act('d-edit', `${ph('pencil-simple')} Sửa thông tin`) : ''}
      ${editable && exam.cachTao === 'Manual' && qs ? act('d-q', `${ph('puzzle-piece')} Sửa danh sách câu`) : ''}
      ${editable && exam.cachTao === 'Random' ? act('d-regen', `${ph('shuffle')} Sinh lại đề`) : ''}
      ${editable ? act('d-send', `${ph('paper-plane-tilt')} Gửi duyệt`, 'btn-orange sm') : ''}
      ${act('d-close', 'Đóng')}</div>`;

  const done = () => { closeModal(ov); onDone(); };
  const bindBtn = (id, fn) => { const b = $('#' + id, ov); if (b) b.onclick = fn; };
  bindBtn('d-close', () => closeModal(ov));
  bindBtn('d-send', () => confirmBox('Gửi đề này cho trưởng bộ môn duyệt? Sau khi gửi bạn không sửa được nữa.',
    async () => { if (await run(null, () => examsApi.submit(exam.id), 'Đã gửi duyệt')) done(); }, 'Gửi duyệt'));
  bindBtn('d-del', () => confirmBox('Xóa đề thi này? Không thể khôi phục.',
    async () => { if (await run(null, () => examsApi.del(exam.id), 'Đã xóa đề thi')) done(); }, 'Xóa'));
  bindBtn('d-regen', () => confirmBox('Bốc ngẫu nhiên lại toàn bộ câu hỏi theo ma trận hiện có?',
    async () => { if (await run(null, () => examsApi.generate(exam.id), 'Đã sinh lại đề')) done(); }, 'Sinh lại'));
  bindBtn('d-edit', () => editInfo(exam, done));
  bindBtn('d-q', () => editQuestions(exam, qs, done));
}

/* Sửa tiêu đề và thời gian */
function editInfo(exam, done) {
  const ov = modal(`<h2>Sửa thông tin đề</h2>
    <div class="field"><label>Tiêu đề đề thi</label><input id="e-title" maxlength="200" value="${esc(exam.tieuDe)}"></div>
    <div class="field"><label>Thời gian (phút)</label><input id="e-time" type="number" min="1" step="1" value="${exam.thoiGianLam}"></div>
    <p class="muted">Môn học, cách tạo và tổng điểm không đổi được sau khi đề đã có câu hỏi.</p>
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="e-ok">Lưu</button></div>`);
  $('[data-close]', ov).onclick = () => closeModal(ov);
  $('#e-ok', ov).onclick = async e => {
    const t = $('#e-title', ov), m = $('#e-time', ov);
    let bad = false;
    if (!t.value.trim()) { invalid(t.parentElement, 'Nhập tiêu đề'); bad = true; }
    if (!(Number.isInteger(+m.value) && +m.value > 0)) { invalid(m.parentElement, 'Thời gian phải là số nguyên lớn hơn 0'); bad = true; }
    if (bad) return;
    const body = { monHocId: exam.monHocId, tieuDe: t.value.trim(), thoiGianLam: +m.value, tongDiem: exam.tongDiem, cachTao: exam.cachTao };
    if (await run(e.currentTarget, () => examsApi.update(exam.id, body), 'Đã cập nhật đề thi')) { closeModal(ov); done(); }
  };
}

/* Sửa danh sách câu của đề thủ công (gửi lại toàn bộ danh sách) */
async function editQuestions(exam, current, done) {
  let all, chs;
  try { [all, chs] = await Promise.all([questionsApi.list(), chaptersApi.list()]); }
  catch (ex) { if (!handleAuthError(ex)) toast(ex.message, 'error'); return; }

  const ov = modal(`<h2>Sửa danh sách câu hỏi</h2><div id="p-box"></div>
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="p-ok">Lưu danh sách</button></div>`);
  ov.firstElementChild.classList.add('xwide');
  const picker = questionPicker($('#p-box', ov), {
    questions: all.filter(q => q.monHocId === exam.monHocId),
    chapters: chs.filter(c => c.monHocId === exam.monHocId).sort((a, b) => a.thuTu - b.thuTu),
    selected: current.map(q => ({ id: q.cauHoiId, diem: q.diem })),
    getTotal: () => exam.tongDiem
  });
  $('[data-close]', ov).onclick = () => closeModal(ov);
  $('#p-ok', ov).onclick = async e => {
    const err = picker.validate();
    if (err) return toast(err, 'warn');
    if (await run(e.currentTarget, () => examsApi.setQuestions(exam.id, picker.getList()), 'Đã cập nhật danh sách câu hỏi')) { closeModal(ov); done(); }
  };
}
