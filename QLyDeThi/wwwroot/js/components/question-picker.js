/* components/question-picker.js - CHỌN CÂU HỎI cho đề thi thủ công.
   Bên trái: ngân hàng câu hỏi của môn (lọc theo chương, độ khó, loại, từ khóa), tick để thêm vào đề.
   Bên phải: các câu đã chọn theo thứ tự, nhập điểm từng câu, đổi thứ tự, bỏ chọn; dưới cùng so tổng điểm với tổng điểm đề.
   Dùng ở: views/teacher/create.js (tạo đề) và views/teacher/exam-detail.js (sửa danh sách câu của đề).
   questionPicker(root, { questions, chapters, selected: [{id, diem}], getTotal: () => số })
   trả về { getList(), validate(), refresh() }  - getList() cho ra [{ cauHoiId, thuTu, diem }] đúng định dạng máy chủ. */
import { $, $$, esc, ph } from '../core/dom.js';
import { fmtNum } from '../core/format.js';
import { DIFFICULTY, QUESTION_TYPE } from '../config/enums.js';
import { difficultyBadge, typeLabel } from './badge.js';

const SHOW = 40;                       // số câu tối đa hiện bên trái, còn lại lọc để tìm
const r2 = n => Math.round(n * 100) / 100;
const cut = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s);

export function questionPicker(mountPoint, { questions, chapters, selected = [], getTotal }) {
  /* Mỗi lần dựng dùng một khung mới, để trình nghe sự kiện của lần dựng trước (đổi môn, đổi thẻ) không còn sót lại */
  const root = document.createElement('div');
  mountPoint.replaceChildren(root);
  const byId = Object.fromEntries(questions.map(q => [q.id, q]));
  let sel = selected.filter(s => byId[s.id]).map(s => ({ ...s }));
  const f = { chapter: '', diff: '', type: '', q: '' };

  root.innerHTML = `<div class="picker">
    <div class="picker-pane">
      <h4>Ngân hàng câu hỏi <small id="pk-count"></small></h4>
      <div class="toolbar">
        <select data-f="chapter"><option value="">Mọi chương</option>${chapters.map(c => `<option value="${c.id}">${esc(c.tenChuong)}</option>`).join('')}</select>
        <select data-f="diff"><option value="">Mọi độ khó</option>${Object.entries(DIFFICULTY).map(([k, d]) => `<option value="${k}">${d.label}</option>`).join('')}</select>
        <select data-f="type"><option value="">Mọi loại</option>${Object.entries(QUESTION_TYPE).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select>
        <input type="search" data-f="q" placeholder="Tìm nội dung...">
      </div>
      <div id="pk-left" class="pick-list"></div>
    </div>
    <div class="picker-pane">
      <h4>Câu hỏi trong đề <small id="pk-n"></small></h4>
      <div id="pk-right" class="pick-list"></div>
      <div id="pk-foot" class="pick-foot"></div>
    </div>
  </div>`;

  const visible = () => {
    const q = f.q.trim().toLowerCase();
    return questions.filter(x => (!f.chapter || x.chuongId === +f.chapter) && (!f.diff || x.doKho === +f.diff) && (!f.type || x.loaiCauHoi === f.type) && (!q || x.noiDung.toLowerCase().includes(q)));
  };

  function drawLeft() {
    const list = visible(), chosen = new Set(sel.map(s => s.id));
    $('#pk-count', root).textContent = `(${list.length} câu)`;
    $('#pk-left', root).innerHTML = list.length
      ? list.slice(0, SHOW).map(x => `<label class="pick"><input type="checkbox" data-pick="${x.id}" ${chosen.has(x.id) ? 'checked' : ''}>
          <span>${esc(cut(x.noiDung, 110))}<small>${esc(x.tenChuong)} · ${typeLabel(x.loaiCauHoi)} · ${difficultyBadge(x.doKho)}</small></span></label>`).join('')
        + (list.length > SHOW ? `<p class="muted">Đang hiện ${SHOW}/${list.length} câu, hãy lọc thêm để tìm câu khác.</p>` : '')
      : '<p class="muted">Không có câu hỏi nào khớp. Hãy thêm câu hỏi ở mục Ngân hàng câu hỏi.</p>';
  }

  function drawRight() {
    $('#pk-n', root).textContent = `(${sel.length} câu)`;
    $('#pk-right', root).innerHTML = sel.length
      ? sel.map((s, i) => `<div class="pick sel"><b class="no">${i + 1}</b>
          <span>${esc(cut(byId[s.id].noiDung, 80))}<small>${typeLabel(byId[s.id].loaiCauHoi)} · ${difficultyBadge(byId[s.id].doKho)}</small></span>
          <input type="number" min="0" step="0.25" value="${s.diem}" data-diem="${s.id}" title="Điểm">
          <span class="mv"><button data-mv="${s.id}" data-d="-1" title="Lên" ${i === 0 ? 'disabled' : ''}>${ph('arrow-up')}</button><button data-mv="${s.id}" data-d="1" title="Xuống" ${i === sel.length - 1 ? 'disabled' : ''}>${ph('arrow-down')}</button><button data-rm="${s.id}" title="Bỏ">${ph('x')}</button></span></div>`).join('')
      : '<p class="muted">Chưa chọn câu nào. Tick câu hỏi ở bên trái.</p>';
    drawFoot();
  }

  function drawFoot() {
    const total = r2(+getTotal() || 0), sum = r2(sel.reduce((a, s) => a + (+s.diem || 0), 0));
    const ok = sel.length && sum === total;
    $('#pk-foot', root).innerHTML = `<span class="${ok ? 'ok' : 'bad'}">Tổng điểm các câu: <b>${fmtNum(sum)}</b> / ${fmtNum(total)}</span>
      <button class="btn-ghost sm" data-even ${sel.length ? '' : 'disabled'}>Chia đều điểm</button>`;
  }

  /* Chia đều: phần dư (do làm tròn 2 số lẻ) dồn vào câu cuối để tổng đúng bằng tổng điểm đề */
  function splitEvenly() {
    const total = r2(+getTotal() || 0), n = sel.length;
    if (!n || total <= 0) return;
    const each = Math.floor(total / n * 100) / 100;
    sel.forEach(s => { s.diem = each; });
    sel[n - 1].diem = r2(total - each * (n - 1));
    drawRight();
  }

  root.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.f) { f[t.dataset.f] = t.value; drawLeft(); }
    else if (t.dataset.pick) {
      const id = +t.dataset.pick;
      if (t.checked) sel.push({ id, diem: 0 }); else sel = sel.filter(s => s.id !== id);
      drawRight();   // bên trái không vẽ lại để giữ nguyên vị trí cuộn khi chọn nhiều câu
    }
  });
  root.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.f === 'q') { f.q = t.value; drawLeft(); }
    else if (t.dataset.diem) { sel.find(s => s.id === +t.dataset.diem).diem = +t.value; drawFoot(); }
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.even !== undefined) return splitEvenly();
    if (b.dataset.rm) { sel = sel.filter(s => s.id !== +b.dataset.rm); drawLeft(); return drawRight(); }
    if (b.dataset.mv) {
      const i = sel.findIndex(s => s.id === +b.dataset.mv), j = i + +b.dataset.d;
      if (j >= 0 && j < sel.length) { [sel[i], sel[j]] = [sel[j], sel[i]]; drawRight(); }
    }
  });

  drawLeft(); drawRight();

  return {
    getList: () => sel.map((s, i) => ({ cauHoiId: s.id, thuTu: i + 1, diem: +s.diem })),
    refresh: drawFoot,
    validate() {
      if (!sel.length) return 'Hãy chọn ít nhất một câu hỏi.';
      if (sel.some(s => !(+s.diem > 0))) return 'Mỗi câu hỏi phải có điểm lớn hơn 0.';
      const total = r2(+getTotal() || 0), sum = r2(sel.reduce((a, s) => a + +s.diem, 0));
      return sum === total ? null : `Tổng điểm các câu (${fmtNum(sum)}) phải bằng tổng điểm đề (${fmtNum(total)}). Bấm "Chia đều điểm" để tự chia.`;
    }
  };
}
