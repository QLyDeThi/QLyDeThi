/* views/teacher/question-form.js - hộp thoại XEM và THÊM / SỬA câu hỏi (dùng bởi questions.js).
   Trắc nghiệm: nhiều phương án, tick các phương án đúng (máy chủ yêu cầu điểm phương án = 0).
   Tự luận: đáp án mẫu (văn bản) và các "ý chấm điểm" (mỗi ý có điểm > 0). Các ý chấm điểm không bắt buộc. */
import { $, esc, ph } from '../../core/dom.js';
import { S } from '../../core/state.js';
import { fmtNum } from '../../core/format.js';
import { toast } from '../../core/toast.js';
import { modal, closeModal, invalid } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { handleAuthError } from '../../core/session.js';
import { DIFFICULTY, QUESTION_TYPE } from '../../config/enums.js';
import { questionsApi } from '../../api/questions.js';
import { difficultyBadge, typeLabel } from '../../components/badge.js';

const blank = type => (type === 'MultipleChoice'
  ? [1, 2, 3, 4].map(() => ({ noiDung: '', laDapAnDung: false }))
  : []);

/* ---- Xem chi tiết ---- */
export async function openQuestionView(q) {
  let answers;
  try { answers = await questionsApi.answers(q.id); }
  catch (ex) { if (!handleAuthError(ex)) toast(ex.message, 'error'); return; }

  const body = q.loaiCauHoi === 'MultipleChoice'
    ? answers.map(a => `<div class="opt ${a.laDapAnDung ? 'right' : ''}">${a.laDapAnDung ? ph('check') + ' ' : ''}${esc(a.noiDung)}</div>`).join('') || '<p class="muted">Câu hỏi chưa có phương án nào.</p>'
    : (q.dapAnMau ? `<p><b>Đáp án mẫu:</b></p><div class="opt">${esc(q.dapAnMau)}</div>` : '')
      + (answers.length ? '<p><b>Các ý chấm điểm:</b></p>' + answers.map(a => `<div class="opt">${esc(a.noiDung)} <b>(${fmtNum(a.diem)} điểm)</b></div>`).join('') : '')
      || '<p class="muted">Chưa có đáp án mẫu.</p>';

  const ov = modal(`<div class="q-view"><h2>Chi tiết câu hỏi</h2>
    <div class="meta"><span class="badge">${esc(q.tenMon)}</span><span class="badge">${esc(q.tenChuong)}</span><span class="badge">${typeLabel(q.loaiCauHoi)}</span>${difficultyBadge(q.doKho)}</div>
    <p>${esc(q.noiDung).replace(/\n/g, '<br>')}</p>${body}
    <p class="muted">Người tạo: ${esc(q.tenNguoiTao)}</p>
    <div class="modal-foot"><button class="btn-ghost" data-close>Đóng</button></div></div>`);
  ov.firstElementChild.classList.add('wide');
  $('[data-close]', ov).onclick = () => closeModal(ov);
}

/* ---- Thêm / sửa ----
   opts: { q (null = thêm), mine: môn được phân công, chapters: mọi chương, subjectId: môn mặc định, onDone } */
export async function openQuestionForm({ q = null, mine, chapters, subjectId, onDone }) {
  const edit = !!q;
  let old = [];
  if (edit) {
    try { old = await questionsApi.answers(q.id); }
    catch (ex) { if (!handleAuthError(ex)) toast(ex.message, 'error'); return; }
  }

  const startType = edit ? q.loaiCauHoi : 'MultipleChoice';
  const cache = { [startType]: edit ? old.map(a => ({ ...a })) : blank(startType) };
  let type = startType;
  const chOf = sid => chapters.filter(c => c.monHocId === sid).sort((a, b) => a.thuTu - b.thuTu);
  const sub0 = edit ? q.monHocId : (mine.some(m => m.monHocId === subjectId) ? subjectId : mine[0].monHocId);

  const ov = modal(`<h2>${edit ? 'Sửa câu hỏi' : 'Thêm câu hỏi'}</h2>
    <div class="row">
      <div class="field"><label>Môn học</label><select id="f-sub" ${edit ? 'disabled' : ''}>${mine.map(m => `<option value="${m.monHocId}" ${m.monHocId === sub0 ? 'selected' : ''}>${esc(m.tenMon)}</option>`).join('')}</select></div>
      <div class="field"><label>Chương</label><select id="f-ch"></select></div>
    </div>
    <div class="row">
      <div class="field"><label>Loại câu hỏi</label><select id="f-type">${Object.entries(QUESTION_TYPE).map(([k, v]) => `<option value="${k}" ${k === type ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="field"><label>Độ khó</label><select id="f-diff">${Object.entries(DIFFICULTY).map(([k, d]) => `<option value="${k}" ${edit && q.doKho === +k ? 'selected' : ''}>${d.label}</option>`).join('')}</select></div>
    </div>
    <div class="field"><label>Nội dung câu hỏi</label><textarea id="f-text">${esc(edit ? q.noiDung : '')}</textarea></div>
    <div id="f-extra"></div>
    <div id="f-rows"></div>
    <div class="modal-foot"><button class="btn-ghost" data-close>Hủy</button><button class="btn-orange sm" id="f-ok">Lưu</button></div>`);
  ov.firstElementChild.classList.add('wide');

  const drawChapters = () => {
    const list = chOf(+$('#f-sub', ov).value), cur = edit ? q.chuongId : 0;
    $('#f-ch', ov).innerHTML = list.length
      ? list.map(c => `<option value="${c.id}" ${c.id === cur ? 'selected' : ''}>${esc(c.tenChuong)}</option>`).join('')
      : '<option value="">(Môn này chưa có chương)</option>';
  };

  /* Ô đáp án mẫu của câu tự luận: chỉ vẽ khi đổi loại câu (không vẽ lại mỗi lần thêm / xóa dòng, kẻo mất chữ đang gõ) */
  const drawExtra = () => {
    $('#f-extra', ov).innerHTML = type === 'Essay'
      ? `<div class="field"><label>Đáp án mẫu (không bắt buộc)</label><textarea id="f-mau">${esc(cache.mau ?? (edit ? (q.dapAnMau || '') : ''))}</textarea></div>` : '';
  };

  const drawRows = () => {
    const rows = cache[type];
    if (type === 'MultipleChoice') {
      $('#f-rows', ov).innerHTML = `<label class="lbl">Các phương án (tick phương án đúng)</label>` + rows.map((r, i) => `<div class="ans-row" data-i="${i}">
        <input data-k="noiDung" value="${esc(r.noiDung)}" placeholder="Phương án ${i + 1}">
        <label class="ok-tick"><input type="checkbox" data-k="laDapAnDung" ${r.laDapAnDung ? 'checked' : ''}>Đúng</label>
        <button data-del="${i}" title="Xóa">${ph('x')}</button></div>`).join('') + `<button class="btn-ghost sm" id="f-add">${ph('plus')} Thêm phương án</button>`;
    } else {
      $('#f-rows', ov).innerHTML = `<label class="lbl">Các ý chấm điểm (không bắt buộc)</label>` + rows.map((r, i) => `<div class="ans-row" data-i="${i}">
        <input data-k="noiDung" value="${esc(r.noiDung)}" placeholder="Ý ${i + 1}">
        <input data-k="diem" type="number" min="0" step="0.25" value="${r.diem ?? ''}" placeholder="Điểm">
        <button data-del="${i}" title="Xóa">${ph('x')}</button></div>`).join('') + `<button class="btn-ghost sm" id="f-add">${ph('plus')} Thêm ý chấm điểm</button>`;
    }
  };

  drawChapters(); drawExtra(); drawRows();

  $('#f-sub', ov).onchange = drawChapters;
  $('#f-type', ov).onchange = e => {
    const mau = $('#f-mau', ov);
    if (mau) cache.mau = mau.value;
    type = e.target.value;
    if (!cache[type]) cache[type] = blank(type);
    drawExtra(); drawRows();
  };
  ov.addEventListener('input', e => {
    const t = e.target, row = t.closest('.ans-row');
    if (!row || !t.dataset.k) return;
    cache[type][+row.dataset.i][t.dataset.k] = t.type === 'checkbox' ? t.checked : t.value;
  });
  ov.addEventListener('click', e => {
    if (e.target.closest('#f-add')) { cache[type].push(type === 'MultipleChoice' ? { noiDung: '', laDapAnDung: false } : { noiDung: '', diem: '' }); drawRows(); }
    const d = e.target.closest('[data-del]');
    if (d) { cache[type].splice(+d.dataset.del, 1); drawRows(); }
  });
  $('[data-close]', ov).onclick = () => closeModal(ov);

  $('#f-ok', ov).onclick = async e => {
    const text = $('#f-text', ov), ch = $('#f-ch', ov);
    let bad = false;
    if (!ch.value) { invalid(ch.parentElement, 'Chọn chương (môn này cần có chương trước)'); bad = true; }
    if (!text.value.trim()) { invalid(text.parentElement, 'Nhập nội dung câu hỏi'); bad = true; }

    /* Chỉ giữ các dòng có nội dung */
    const rows = cache[type].filter(r => String(r.noiDung).trim());
    let msg = '';
    if (type === 'MultipleChoice') {
      if (rows.length < 2) msg = 'Câu trắc nghiệm cần ít nhất 2 phương án.';
      else if (!rows.some(r => r.laDapAnDung)) msg = 'Hãy tick ít nhất một phương án đúng.';
    } else if (rows.some(r => !(+r.diem > 0))) msg = 'Mỗi ý chấm điểm phải có điểm lớn hơn 0.';
    if (msg) { toast(msg, 'warn'); bad = true; }
    if (bad) return;

    const answers = rows.map(r => ({
      ...(r.id ? { id: r.id } : {}),
      noiDung: String(r.noiDung).trim(),
      laDapAnDung: type === 'MultipleChoice' ? !!r.laDapAnDung : false,
      diem: type === 'MultipleChoice' ? 0 : +r.diem
    }));
    const mau = type === 'Essay' ? ($('#f-mau', ov).value.trim() || null) : null;
    const body = { chuongId: +ch.value, loaiCauHoi: type, noiDung: text.value.trim(), doKho: +$('#f-diff', ov).value, dapAnMau: mau };

    const ok = await run(e.currentTarget, async () => {
      if (edit) await questionsApi.update(q.id, body, answers, old);
      else await questionsApi.create({ monHocId: +$('#f-sub', ov).value, ...body }, answers, S.user.id);
    }, edit ? 'Đã cập nhật câu hỏi' : 'Đã thêm câu hỏi');
    if (ok) { closeModal(ov); onDone(+$('#f-sub', ov).value); }
  };
}
