/* components/charts.js - biểu đồ thanh xếp chồng và biểu đồ tròn, vẽ bằng HTML/SVG, không cần thư viện */
import { esc } from '../core/dom.js';

/* Chú thích màu. segs = [{ key, label, color }] */
export const legend = segs =>
  `<div class="legend">${segs.map(s => `<span><i class="lg" style="background:${s.color}"></i>${esc(s.label)}</span>`).join('')}</div>`;

/* Thanh ngang xếp chồng, mỗi dòng một đối tượng (môn học...).
   rows = [{ name, values: { [key]: số } }],  segs = [{ key, label, color }] */
export function stackedBars(rows, segs) {
  const total = r => segs.reduce((a, s) => a + (r.values[s.key] || 0), 0);
  const max = Math.max(1, ...rows.map(total));
  return `<div class="hbars">${rows.map((r, i) => `<div class="hbar">
    <span class="name" title="${esc(r.name)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(r.name)}</span>
    <div class="bar-track"><div class="seg-bar" style="--w:${total(r) / max * 100}%;--i:${i}">${segs.map(s =>
      `<span style="flex:${r.values[s.key] || 0};background:${s.color}" title="${esc(s.label)}: ${r.values[s.key] || 0}"></span>`).join('')}</div></div>
    <span class="val">${total(r)}</span></div>`).join('')}</div>`;
}

/* Biểu đồ tròn. items = [{ label, n, color }], label = chữ nhỏ ở giữa vòng */
export function donut(items, label) {
  const sum = items.reduce((a, s) => a + s.n, 0), total = sum || 1, r = 56, C = 2 * Math.PI * r;
  let off = 0;
  const arcs = items.filter(s => s.n > 0).map((s, i) => {
    const len = s.n / total * C;
    const el = `<circle class="arc" cx="75" cy="75" r="${r}" stroke="${s.color}" stroke-dasharray="${Math.max(len - 3, 0)} ${C}" stroke-dashoffset="${-off}" style="animation-delay:${i * 150 + 200}ms"><title>${esc(s.label)}: ${s.n}</title></circle>`;
    off += len;
    return el;
  }).join('');
  return `<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="${r}"/>${arcs}</svg>
    <div class="donut-center"><b>${sum}</b><small>${esc(label)}</small></div></div>
    <ul class="donut-legend">${items.map(s => `<li><i style="background:${s.color}"></i>${esc(s.label)}<b>${s.n}</b></li>`).join('')}</ul></div>`;
}
