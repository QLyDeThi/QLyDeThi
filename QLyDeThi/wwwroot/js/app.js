/* app.js - dữ liệu mẫu, vẽ biểu đồ, lọc bảng, thông báo, chế độ sáng/tối.
   Khi có API, thay các mảng dữ liệu bên dưới bằng fetch('/api/...'). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Dữ liệu mẫu ---------- */
const STATS = {
  7:  [{ ico: '📚', c: 'purple', label: 'Môn học',  n: 12,  note: 'Tổng số môn học',        t: '+1',    up: true,  s: [8, 9, 9, 10, 10, 11, 12], color: '#a78bfa' },
       { ico: '❓', c: 'blue',   label: 'Câu hỏi',  n: 850, note: 'Trong ngân hàng câu hỏi', t: '+24',   up: true,  s: [790, 800, 806, 815, 826, 838, 850], color: '#38bdf8' },
       { ico: '📝', c: 'orange', label: 'Đề thi',   n: 45,  note: 'Tổng số đề đã tạo',      t: '+3',    up: true,  s: [38, 39, 40, 41, 42, 43, 45], color: '#fbbf24' },
       { ico: '✓',  c: 'green',  label: 'Chờ duyệt', n: 8,  note: 'Đề thi đang chờ xử lý',  t: '-2',    up: false, s: [12, 11, 11, 10, 9, 9, 8], color: '#4ade80', pad: 2 }],
  30: [{ ico: '📚', c: 'purple', label: 'Môn học',  n: 12,  note: 'Tổng số môn học',        t: '+2',    up: true,  s: [7, 8, 9, 9, 10, 11, 12], color: '#a78bfa' },
       { ico: '❓', c: 'blue',   label: 'Câu hỏi',  n: 850, note: 'Trong ngân hàng câu hỏi', t: '+96',   up: true,  s: [600, 640, 700, 750, 790, 820, 850], color: '#38bdf8' },
       { ico: '📝', c: 'orange', label: 'Đề thi',   n: 45,  note: 'Tổng số đề đã tạo',      t: '+11',   up: true,  s: [20, 26, 30, 34, 38, 41, 45], color: '#fbbf24' },
       { ico: '✓',  c: 'green',  label: 'Chờ duyệt', n: 8,  note: 'Đề thi đang chờ xử lý',  t: '+3',    up: true,  s: [3, 5, 4, 7, 6, 9, 8], color: '#4ade80', pad: 2 }],
  90: [{ ico: '📚', c: 'purple', label: 'Môn học',  n: 12,  note: 'Tổng số môn học',        t: '+5',    up: true,  s: [4, 6, 7, 9, 10, 11, 12], color: '#a78bfa' },
       { ico: '❓', c: 'blue',   label: 'Câu hỏi',  n: 850, note: 'Trong ngân hàng câu hỏi', t: '+410',  up: true,  s: [300, 380, 480, 600, 700, 790, 850], color: '#38bdf8' },
       { ico: '📝', c: 'orange', label: 'Đề thi',   n: 45,  note: 'Tổng số đề đã tạo',      t: '+32',   up: true,  s: [6, 12, 20, 28, 35, 41, 45], color: '#fbbf24' },
       { ico: '✓',  c: 'green',  label: 'Chờ duyệt', n: 8,  note: 'Đề thi đang chờ xử lý',  t: '+1',    up: true,  s: [5, 6, 9, 7, 10, 8, 8], color: '#4ade80', pad: 2 }]
};
const SUBJECTS = [
  { name: 'Lập trình Java', e: 70, m: 70, h: 40 }, { name: 'Lập trình C#', e: 60, m: 55, h: 35 },
  { name: 'Cơ sở dữ liệu', e: 50, m: 55, h: 35 }, { name: 'Lập trình Web', e: 45, m: 50, h: 25 },
  { name: 'Hướng đối tượng', e: 50, m: 50, h: 30 }, { name: 'Mạng máy tính', e: 55, m: 50, h: 25 }
];
const STATUS = [
  { key: 'draft', label: 'Bản nháp', n: 12, color: '#0ea5e9' },
  { key: 'pending', label: 'Chờ duyệt', n: 8, color: '#f59e0b' },
  { key: 'approved', label: 'Đã duyệt', n: 25, color: '#22c55e' }
];
const ACTIVITY = [
  { ico: '✓', c: 'ok', text: '<b>Phạm Quốc Minh</b> đã duyệt đề "Cuối kỳ CSDL"', time: '10 phút trước' },
  { ico: '＋', c: 'pri', text: '<b>Nguyễn Văn A</b> thêm 12 câu hỏi vào môn Java', time: '45 phút trước' },
  { ico: '↑', c: 'warn', text: '<b>Trần Văn B</b> gửi đề "Giữa kỳ Web" chờ duyệt', time: '2 giờ trước' },
  { ico: '✕', c: 'bad', text: '<b>Phạm Quốc Minh</b> từ chối đề "Kiểm tra chương 1"', time: '3 giờ trước' },
  { ico: '⬇', c: 'info', text: '<b>Võ Thanh Thảo</b> xuất đề "Cuối kỳ OOP" ra PDF', time: 'Hôm qua' }
];
const EXAMS = [
  { id: 'DT001', name: 'Đề kiểm tra giữa kỳ', subject: 'Lập trình Java', by: 'Nguyễn Văn A', q: 30, st: 'pending' },
  { id: 'DT002', name: 'Đề thi cuối kỳ', subject: 'Cơ sở dữ liệu', by: 'Trần Văn B', q: 40, st: 'approved' },
  { id: 'DT003', name: 'Đề kiểm tra chương 1', subject: 'Lập trình C#', by: 'Lê Văn C', q: 15, st: 'draft' },
  { id: 'DT004', name: 'Giữa kỳ Lập trình Web', subject: 'Lập trình Web', by: 'Trần Văn B', q: 25, st: 'pending' },
  { id: 'DT005', name: 'Cuối kỳ Hướng đối tượng', subject: 'Hướng đối tượng', by: 'Nguyễn Văn A', q: 40, st: 'approved' },
  { id: 'DT006', name: 'Kiểm tra 15 phút Mạng', subject: 'Mạng máy tính', by: 'Lê Văn C', q: 10, st: 'draft' }
];
const LABEL = { pending: 'Chờ duyệt', approved: 'Đã duyệt', draft: 'Bản nháp' };

/* ---------- Tiện ích ---------- */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2600);
}
function countUp(el, to, pad = 0) {
  const t0 = performance.now(), dur = 900;
  const fmt = v => String(v).padStart(pad, '0');
  const step = t => {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function spark(values, color) {
  const w = 200, h = 38, min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const pts = values.map((v, i) => [i * w / (values.length - 1), h - 4 - (v - min) / span * (h - 8)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="--c:${color}" aria-hidden="true">
    <path class="area" d="${line} L${w} ${h} L0 ${h} Z"/><path class="line" pathLength="1" d="${line}"/></svg>`;
}

/* ---------- Vẽ các khối ---------- */
function renderStats(range) {
  $('#stats').innerHTML = STATS[range].map((s, i) => `
    <div class="stat-card" style="--i:${i}">
      <div class="stat-top"><div class="stat-icon ${s.c}">${s.ico}</div><span class="trend ${s.up ? 'up' : 'down'}">${s.up ? '▲' : '▼'} ${s.t}</span></div>
      <div class="stat-label">${s.label}</div>
      <div class="stat-number" data-n="${s.n}" data-pad="${s.pad || 0}">0</div>
      <div class="stat-note">${s.note}</div>
      ${spark(s.s, s.color)}
    </div>`).join('');
  $$('.stat-number').forEach(el => countUp(el, +el.dataset.n, +el.dataset.pad));
}

function renderBars() {
  const max = Math.max(...SUBJECTS.map(s => s.e + s.m + s.h));
  $('#subjectBars').innerHTML = SUBJECTS.map((s, i) => {
    const total = s.e + s.m + s.h;
    return `<div class="hbar"><span class="name">${s.name}</span>
      <div class="bar-track"><div class="seg-bar" style="--w:${total / max * 100}%;--i:${i}">
        <span class="easy" style="flex:${s.e}" title="Dễ: ${s.e}"></span><span class="mid" style="flex:${s.m}" title="Trung bình: ${s.m}"></span><span class="hard" style="flex:${s.h}" title="Khó: ${s.h}"></span>
      </div></div><span class="val">${total}</span></div>`;
  }).join('');
}

function renderDonut() {
  const total = STATUS.reduce((a, s) => a + s.n, 0), r = 56, C = 2 * Math.PI * r;
  let offset = 0;
  const arcs = STATUS.map((s, i) => {
    const len = s.n / total * C, gap = 3;
    const el = `<circle class="arc" cx="75" cy="75" r="${r}" stroke="${s.color}" stroke-dasharray="${Math.max(len - gap, 0)} ${C}" stroke-dashoffset="${-offset}" style="animation-delay:${i * 150 + 200}ms"><title>${s.label}: ${s.n}</title></circle>`;
    offset += len; return el;
  }).join('');
  $('#donut').innerHTML = `<svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="${r}"/>${arcs}</svg>
    <div class="donut-center"><b>${total}</b><small>đề thi</small></div>`;
  $('#donutLegend').innerHTML = STATUS.map(s => `<li><i style="background:${s.color}"></i>${s.label}<b>${s.n}</b></li>`).join('');
}

function renderTimeline() {
  $('#timeline').innerHTML = ACTIVITY.map((a, i) => `<li class="tl-item" style="--i:${i}"><span class="tl-ico ${a.c}">${a.ico}</span><div><p>${a.text}</p><small>${a.time}</small></div></li>`).join('');
}

function renderFlow() {
  const steps = [['Bản nháp', 12, '#0ea5e9'], ['Chờ duyệt', 8, '#f59e0b'], ['Đã duyệt', 25, '#22c55e'], ['Bị từ chối', 3, '#ef4444']];
  $('#flow').innerHTML = steps.map((s, i) => `<div class="step" style="--c:${s[2]};--i:${i}"><b>${s[1]}</b><small>${s[0]}</small></div>`).join('');
}

let filter = 'all', query = '';
function renderTable() {
  const q = query.trim().toLowerCase();
  const rows = EXAMS.filter(e => (filter === 'all' || e.st === filter) &&
    (!q || [e.id, e.name, e.subject, e.by].some(v => v.toLowerCase().includes(q))));
  $('#examBody').innerHTML = rows.map((e, i) => `<tr style="--i:${i}">
    <td><span class="code">${e.id}</span></td><td>${e.name}</td><td>${e.subject}</td><td>${e.by}</td><td>${e.q}</td>
    <td><span class="status ${e.st}">${LABEL[e.st]}</span></td>
    <td><div class="row-actions"><button title="Xem" data-toast="Xem đề ${e.id}">👁</button><button title="Xuất file" data-toast="Đang xuất ${e.id}...">⬇</button></div></td></tr>`).join('');
  $('#emptyRow').hidden = rows.length > 0;
  $('#rowCount').textContent = rows.length + ' / ' + EXAMS.length + ' đề';
}

/* ---------- Sự kiện ---------- */
$('#range').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#range button').forEach(x => x.classList.toggle('on', x === b)); renderStats(b.dataset.range);
});
$('#statusTabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $$('#statusTabs button').forEach(x => x.classList.toggle('on', x === b)); filter = b.dataset.f; renderTable();
});
$('#globalSearch').addEventListener('input', e => { query = e.target.value; renderTable(); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#globalSearch').focus(); }
  if (e.key === 'Escape') { $('.dropdown').classList.remove('open'); $('#sidebar').classList.remove('open'); }
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-toast]'); if (t) toast(t.dataset.toast);
  if (!e.target.closest('.dropdown')) $('.dropdown').classList.remove('open');
});
$('#bellBtn').addEventListener('click', () => $('.dropdown').classList.toggle('open'));
$('#readAll').addEventListener('click', () => { $$('.dd-item').forEach(i => i.classList.remove('unread')); $('#bellDot').classList.add('hide'); toast('Đã đánh dấu đã đọc'); });
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));

$$('.menu-item').forEach((a, i) => {
  a.style.setProperty('--i', i);
  a.addEventListener('click', e => {
    e.preventDefault();
    $$('.menu-item').forEach(x => x.classList.toggle('active', x === a));
    $('#sidebar').classList.remove('open');
    const name = a.textContent.replace(/\d+$/, '').trim();
    $('.topbar-title h2').textContent = name;
    if (i > 0) toast('Mở: ' + name);
  });
});
$$('.check input').forEach(c => c.addEventListener('change', () => c.checked && toast('Hoàn thành một việc 🎉')));

function applyTheme(t) {
  document.documentElement.dataset.theme = t; $('#themeBtn').textContent = t === 'light' ? '🌙' : '☀️';
  try { localStorage.setItem('theme', t); } catch (_) { }
}
$('#themeBtn').addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'light' ? 'space' : 'light'));
try { const t = localStorage.getItem('theme'); if (t === 'light') applyTheme('light'); } catch (_) { }

/* ---------- Khởi động ---------- */
(function init() {
  const d = new Date(), h = d.getHours();
  const hello = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
  $('#greeting').textContent = hello + ', Quản trị viên 👋';
  const ds = d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  $('#todayLabel').textContent = '📅 ' + ds.charAt(0).toUpperCase() + ds.slice(1);
  $$('.hero-stats b').forEach(el => countUp(el, +el.dataset.n));
  renderStats(7); renderBars(); renderDonut(); renderTimeline(); renderFlow(); renderTable();
})();
