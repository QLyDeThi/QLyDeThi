/* views/teacher/create.js - TẠO ĐỀ THI (hai cách, chọn bằng thẻ):
   - Thủ công:  tự chọn từng câu hỏi, nhập điểm từng câu              -> POST /api/Dethi/thu-cong
   - Ngẫu nhiên: lập ma trận (chương, loại, độ khó, số câu, điểm/câu) -> POST /api/Dethi, POST /api/MaTranDe, POST /api/Dethi/{id}/sinh-tu-dong
   Đề tạo xong ở trạng thái Bản nháp; vào "Đề của tôi" để xem và gửi duyệt.
   Các thành phần chọn câu / lập ma trận nằm ở components/question-picker.js và components/matrix-builder.js. */
import { $, esc } from '../../core/dom.js';
import { S } from '../../core/state.js';
import { toast } from '../../core/toast.js';
import { invalid } from '../../core/modal.js';
import { run } from '../../core/run.js';
import { go } from '../../core/router.js';
import { assignApi } from '../../api/assign.js';
import { chaptersApi } from '../../api/chapters.js';
import { questionsApi } from '../../api/questions.js';
import { examsApi } from '../../api/exams.js';
import { section, panel, empty } from '../../components/panel.js';
import { questionPicker } from '../../components/question-picker.js';
import { matrixBuilder } from '../../components/matrix-builder.js';

let mine = [], chapters = [], questions = [];
const draft = { subject: null, title: '', time: 60, total: 10, mode: 'Manual' };   // giữ giá trị khi đổi thẻ hoặc đổi môn
let comp = null;

export async function load() {
  [mine, chapters, questions] = await Promise.all([assignApi.mine(), chaptersApi.list(), questionsApi.list()]);
  mine = [...mine].sort((a, b) => a.tenMon.localeCompare(b.tenMon));
  if (!mine.some(m => m.monHocId === draft.subject)) draft.subject = mine.length ? mine[0].monHocId : null;
}

export function render() {
  if (!mine.length) return `<div class="panel">${empty('Bạn chưa được phân công môn nào nên chưa tạo được đề. Hãy liên hệ quản trị viên.')}</div>`;
  return section('Tạo đề thi', 'Nhập thông tin đề, rồi chọn cách tạo', '')
    + panel('Thông tin đề', 'Tổng điểm của đề phải bằng tổng điểm các câu', `<div class="exam-head">
        <div class="field"><label>Môn học</label><select id="x-sub">${mine.map(m => `<option value="${m.monHocId}" ${m.monHocId === draft.subject ? 'selected' : ''}>${esc(m.tenMon)}</option>`).join('')}</select></div>
        <div class="field"><label>Tiêu đề đề thi</label><input id="x-title" maxlength="200" value="${esc(draft.title)}" placeholder="Ví dụ: Giữa kỳ Lập trình Java"></div>
        <div class="field"><label>Thời gian (phút)</label><input id="x-time" type="number" min="1" step="1" value="${draft.time}"></div>
        <div class="field"><label>Tổng điểm</label><input id="x-total" type="number" min="0" step="0.25" value="${draft.total}"></div>
      </div>`)
    + `<div class="tabs"><button data-mode="Manual">Chọn câu thủ công</button><button data-mode="Random">Tạo ngẫu nhiên theo ma trận</button></div>
       <div id="x-body"></div>
       <div class="submit-bar"><button class="primary-btn" id="x-ok"></button></div>`;
}

export function bind(root) {
  if (!$('#x-sub', root)) return;
  const total = () => +$('#x-total', root).value;

  const mount = () => {
    root.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === draft.mode));
    $('#x-ok', root).textContent = draft.mode === 'Manual' ? 'Tạo đề thủ công' : 'Sinh đề ngẫu nhiên';
    const qs = questions.filter(q => q.monHocId === draft.subject), chs = chapters.filter(c => c.monHocId === draft.subject).sort((a, b) => a.thuTu - b.thuTu);
    const box = $('#x-body', root);
    comp = draft.mode === 'Manual'
      ? questionPicker(box, { questions: qs, chapters: chs, getTotal: total })
      : matrixBuilder(box, { questions: qs, chapters: chs, getTotal: total });
  };
  mount();

  $('#x-sub', root).onchange = e => { draft.subject = +e.target.value; mount(); };
  $('#x-title', root).oninput = e => { draft.title = e.target.value; };
  $('#x-time', root).oninput = e => { draft.time = e.target.value; };
  $('#x-total', root).oninput = e => { draft.total = e.target.value; comp.refresh(); };
  root.querySelector('.tabs').onclick = e => {
    const b = e.target.closest('[data-mode]');
    if (b && b.dataset.mode !== draft.mode) { draft.mode = b.dataset.mode; mount(); }
  };

  $('#x-ok', root).onclick = async e => {
    const title = $('#x-title', root), time = $('#x-time', root), tot = $('#x-total', root);
    let bad = false;
    if (!title.value.trim()) { invalid(title.parentElement, 'Nhập tiêu đề đề thi'); bad = true; }
    if (!(Number.isInteger(+time.value) && +time.value > 0)) { invalid(time.parentElement, 'Thời gian phải là số nguyên lớn hơn 0'); bad = true; }
    if (!(+tot.value > 0)) { invalid(tot.parentElement, 'Tổng điểm phải lớn hơn 0'); bad = true; }
    if (bad) return;
    const err = comp.validate();
    if (err) return toast(err, 'warn');

    const info = { monHocId: draft.subject, tieuDe: title.value.trim(), thoiGianLam: +time.value, tongDiem: +tot.value };
    const ok = await run(e.currentTarget, () => (draft.mode === 'Manual'
      ? examsApi.createManual({ ...info, danhSachCauHoi: comp.getList() })
      : examsApi.createRandom(info, comp.getRows(), S.user.id)),
    draft.mode === 'Manual' ? 'Đã tạo đề thi' : 'Đã sinh đề ngẫu nhiên');
    if (ok) { draft.title = ''; go('myexams'); }
  };
}
