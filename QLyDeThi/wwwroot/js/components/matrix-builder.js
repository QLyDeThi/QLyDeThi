/* components/matrix-builder.js - LẬP MA TRẬN ĐỀ cho đề tạo ngẫu nhiên.
   Mỗi dòng: chương + loại câu + độ khó + số câu + điểm mỗi câu. Hệ thống sẽ bốc ngẫu nhiên đúng số câu cho từng dòng.
   Hiện sẵn "bank có N câu" để biết có đủ câu hay không (số này chỉ tính câu bạn thấy được; câu bị ẩn ở máy chủ không tính).
   matrixBuilder(root, { questions, chapters, getTotal }) -> { getRows(), validate(), refresh() } */
import { $, esc, ph } from '../core/dom.js';
import { fmtNum } from '../core/format.js';
import { DIFFICULTY, QUESTION_TYPE } from '../config/enums.js';

const r2 = n => Math.round(n * 100) / 100;
const key = r => r.chuongId + '|' + r.loaiCauHoi + '|' + r.doKho;

export function matrixBuilder(mountPoint, { questions, chapters, getTotal }) {
  /* Mỗi lần dựng dùng một khung mới, để trình nghe sự kiện của lần dựng trước (đổi môn, đổi thẻ) không còn sót lại */
  const root = document.createElement('div');
  mountPoint.replaceChildren(root);
  let rows = [];
  const avail = r => questions.filter(q => q.chuongId === r.chuongId && q.loaiCauHoi === r.loaiCauHoi && q.doKho === r.doKho).length;
  const opts = (obj, cur) => Object.entries(obj).map(([k, v]) => `<option value="${k}" ${String(cur) === k ? 'selected' : ''}>${esc(v.label || v)}</option>`).join('');

  root.innerHTML = `<div class="matrix"><div id="mx-rows"></div>
    <div class="matrix-foot"><button class="btn-ghost sm" id="mx-add" ${chapters.length ? '' : 'disabled'}>${ph('plus')} Thêm dòng</button><span id="mx-sum"></span></div>
    ${chapters.length ? '' : '<p class="muted">Môn này chưa có chương. Hãy thêm chương ở mục Chương trước.</p>'}</div>`;

  const sum = () => r2(rows.reduce((a, r) => a + (+r.soLuong || 0) * (+r.diemMoiCau || 0), 0));

  function draw() {
    const dup = new Set(rows.map(key).filter((k, i, a) => a.indexOf(k) !== i));
    $('#mx-rows', root).innerHTML = rows.length ? rows.map((r, i) => {
      const n = avail(r), short = (+r.soLuong || 0) > n;
      return `<div class="mrow ${dup.has(key(r)) ? 'dup' : ''}" data-i="${i}">
        <select data-k="chuongId">${chapters.map(c => `<option value="${c.id}" ${c.id === r.chuongId ? 'selected' : ''}>${esc(c.tenChuong)}</option>`).join('')}</select>
        <select data-k="loaiCauHoi">${opts(QUESTION_TYPE, r.loaiCauHoi)}</select>
        <select data-k="doKho">${opts(DIFFICULTY, r.doKho)}</select>
        <label>Số câu<input type="number" min="1" step="1" data-k="soLuong" value="${r.soLuong}"></label>
        <label>Điểm/câu<input type="number" min="0" step="0.25" data-k="diemMoiCau" value="${r.diemMoiCau}"></label>
        <span class="av ${short ? 'bad' : ''}">Có ${n} câu${dup.has(key(r)) ? ' · trùng dòng khác' : ''}</span>
        <button class="btn-ghost sm" data-del="${i}" title="Xóa dòng">${ph('x')}</button></div>`;
    }).join('') : '<p class="muted">Chưa có dòng nào. Bấm "+ Thêm dòng".</p>';
    drawSum();
  }
  function drawSum() {
    const total = r2(+getTotal() || 0), s = sum();
    $('#mx-sum', root).innerHTML = `<span class="${rows.length && s === total ? 'ok' : 'bad'}">Tổng điểm ma trận: <b>${fmtNum(s)}</b> / ${fmtNum(total)}</span>`;
  }

  root.addEventListener('click', e => {
    if (e.target.closest('#mx-add')) {
      const used = new Set(rows.map(key));
      const base = { chuongId: chapters[0].id, loaiCauHoi: 'MultipleChoice', doKho: 1, soLuong: 1, diemMoiCau: 1 };
      /* Gợi ý dòng chưa dùng để khỏi trùng */
      outer: for (const c of chapters) for (const t of Object.keys(QUESTION_TYPE)) for (const d of [1, 2, 3]) {
        const cand = { ...base, chuongId: c.id, loaiCauHoi: t, doKho: d };
        if (!used.has(key(cand))) { rows.push(cand); break outer; }
      }
      if (rows.length === used.size) rows.push(base);
      draw();
    }
    const del = e.target.closest('[data-del]');
    if (del) { rows.splice(+del.dataset.del, 1); draw(); }
  });
  root.addEventListener('input', e => {
    const t = e.target, row = t.closest('.mrow');
    if (!row || !t.dataset.k) return;
    const r = rows[+row.dataset.i];
    r[t.dataset.k] = t.tagName === 'SELECT' ? +t.value || t.value : t.value;
    if (t.dataset.k === 'loaiCauHoi') r.loaiCauHoi = t.value;
    drawSum();
    const n = avail(r), av = $('.av', row);
    av.textContent = 'Có ' + n + ' câu';
    av.classList.toggle('bad', (+r.soLuong || 0) > n);
  });
  root.addEventListener('change', e => { if (e.target.tagName === 'SELECT') draw(); });

  draw();

  return {
    getRows: () => rows.map(r => ({ chuongId: +r.chuongId, loaiCauHoi: r.loaiCauHoi, doKho: +r.doKho, soLuong: +r.soLuong, diemMoiCau: +r.diemMoiCau })),
    refresh: drawSum,
    validate() {
      if (!rows.length) return 'Hãy thêm ít nhất một dòng cho ma trận.';
      if (rows.some(r => !(Number.isInteger(+r.soLuong) && +r.soLuong > 0))) return 'Số câu mỗi dòng phải là số nguyên lớn hơn 0.';
      if (rows.some(r => !(+r.diemMoiCau > 0))) return 'Điểm mỗi câu phải lớn hơn 0.';
      if (new Set(rows.map(key)).size !== rows.length) return 'Có dòng ma trận trùng nhau (cùng chương, loại và độ khó). Hãy gộp lại thành một dòng.';
      const lack = rows.find(r => +r.soLuong > avail(r));
      if (lack) {
        const c = chapters.find(x => x.id === +lack.chuongId);
        return `Chương "${c ? c.tenChuong : ''}", ${QUESTION_TYPE[lack.loaiCauHoi]}, ${DIFFICULTY[lack.doKho].label} chỉ có ${avail(lack)} câu nhưng cần ${lack.soLuong} câu.`;
      }
      const total = r2(+getTotal() || 0);
      return sum() === total ? null : `Tổng điểm ma trận (${fmtNum(sum())}) phải bằng tổng điểm đề (${fmtNum(total)}).`;
    }
  };
}
