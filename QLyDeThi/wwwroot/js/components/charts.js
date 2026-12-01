/* components/charts.js - biểu đồ thanh phân bổ chi tiết và biểu đồ tròn, vẽ bằng HTML/SVG */
import { esc } from '../core/dom.js';

/* Chú thích màu. segs = [{ key, label, color }] */
export const legend = segs =>
  `<div class="legend">${segs.map(s => `<span><i class="lg" style="background:${s.color}"></i>${esc(s.label)}</span>`).join('')}</div>`;

/* Thanh ngang phân bổ có số lượng & phần trăm rõ ràng cho từng mục.
   rows = [{ name, values: { [key]: số } }],  segs = [{ key, label, color }] */
export function stackedBars(rows, segs) {
  const total = r => segs.reduce((a, s) => a + (r.values[s.key] || 0), 0);
  const max = Math.max(1, ...rows.map(total));
  const multi = segs.length > 1;

  return `<div class="hbars">${rows.map((r, i) => {
    const sum = total(r);
    const barW = sum === 0 ? 0 : (multi ? 100 : (sum / max) * 100);
    const parts = segs.map(s => {
      const v = r.values[s.key] || 0;
      const pct = sum ? Math.round((v / sum) * 100) : 0;
      return { ...s, v, pct };
    });

    const barSegs = parts
      .filter(p => p.v > 0)
      .map(p => `<span style="flex:${p.v};background:${p.color}" title="${esc(p.label)}: ${p.v}${multi ? ` (${p.pct}%)` : ''}"></span>`)
      .join('');

    const meta = sum === 0
      ? '<span class="hb-empty">Chưa có dữ liệu</span>'
      : parts.map(p => `<span class="hb-stat ${p.v ? '' : 'zero'}"><i style="background:${p.color}"></i>${esc(p.label)}: <b>${p.v}</b>${multi && p.v ? ` <em>(${p.pct}%)</em>` : ''}</span>`).join('');

    return `<div class="hbar" style="--i:${i}">
      <div class="hbar-top">
        <span class="name" title="${esc(r.name)}">${esc(r.name)}</span>
        <span class="val">Tổng: <b>${sum}</b></span>
      </div>
      <div class="bar-track">
        <div class="seg-bar" style="--w:${barW}%;--i:${i}">${barSegs}</div>
      </div>
      <div class="hbar-meta">${meta}</div>
    </div>`;
  }).join('')}</div>`;
}

/* Biểu đồ tròn. items = [{ label, n, color }], label = chữ nhỏ ở giữa vòng */
export function donut(items, label) {
  const sum = items.reduce((a, s) => a + s.n, 0), total = sum || 1, r = 56, C = 2 * Math.PI * r;
  let off = 0;
  const arcs = items.filter(s => s.n > 0).map((s, i) => {
    const len = s.n / total * C;
    const pct = Math.round((s.n / total) * 100);
    const el = `<circle class="arc" cx="75" cy="75" r="${r}" stroke="${s.color}" stroke-dasharray="${Math.max(len - 3, 0)} ${C}" stroke-dashoffset="${-off}" style="animation-delay:${i * 150 + 200}ms"><title>${esc(s.label)}: ${s.n} (${pct}%)</title></circle>`;
    off += len;
    return el;
  }).join('');
  return `<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="${r}"/>${arcs}</svg>
    <div class="donut-center"><b>${sum}</b><small>${esc(label)}</small></div></div>
    <ul class="donut-legend">${items.map(s => {
      const pct = sum ? Math.round((s.n / sum) * 100) : 0;
      return `<li><i style="background:${s.color}"></i>${esc(s.label)}<b>${s.n} <small class="muted">(${pct}%)</small></b></li>`;
    }).join('')}</ul></div>`;
}
