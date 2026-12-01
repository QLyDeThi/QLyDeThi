/* components/hero.js - khối chào mừng đầu trang Tổng quan (chữ + hình trang trí) */
import { esc, ph } from '../core/dom.js';
import { greet } from '../core/format.js';

/* c = {
     chip, mark, h1,              chữ đầu trang (mark được tô nổi bật)
     sub,                         HTML dưới tiêu đề (có thể chứa <b>)
     actions: [{ label, go }],    nút đầu là nút cam, các nút sau là nút viền; go = khóa màn hình cần mở
     stats: [[số, nhãn], ...],    số liệu thật, chạy đếm từ 0
     cap, tags: [3 chữ],          hình trang trí bên phải
     sheet: [dòng 1, dòng 2]      thẻ nhỏ bên phải, nên lấy từ dữ liệu thật
   } */
export function hero(c) {
  return `<div class="hero"><div class="hero-text"><span class="hero-chip">${c.chip}</span>
    <h1><mark>${c.mark}</mark>${c.h1}</h1>
    <p class="hero-sub"><b>${esc(greet())} ${ph('hand-waving')}</b><br>${c.sub}</p>
    <div class="hero-actions">${c.actions.map((a, i) => `<button class="${i ? 'btn-outline' : 'btn-orange'}" data-go="${a.go}">${a.label}</button>`).join('')}</div>
    <div class="hero-stats">${c.stats.map(s => `<div><b data-n="${s[0]}">0</b><small>${s[1]}</small></div>`).join('')}</div></div>
    <div class="hero-visual" aria-hidden="true">
      <div class="hero-glow"></div>
      <div class="exam-mockup">
        <div class="em-head"><span class="em-badge">BTS</span><span class="em-dots"><i></i><i></i><i></i></span></div>
        <div class="em-line w80"></div>
        <div class="em-line w55"></div>
        <div class="em-opts">
          <div class="em-opt on">${ph('check-circle')}<span></span></div>
          <div class="em-opt"><i></i><span></span></div>
          <div class="em-opt"><i></i><span></span></div>
        </div>
      </div>
      <div class="cap">${c.cap}</div>
    ${c.tags.map((t, i) => `<span class="tag t${i + 1}">${t}</span>`).join('')}
    <div class="sheet"><b>${c.sheetIcon ? ph(c.sheetIcon) + ' ' : ''}${esc(c.sheet[0])}</b><small>${esc(c.sheet[1])}</small><div class="bar"><i></i></div></div></div></div>`;
}
