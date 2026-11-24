/* app.js - giao diện theo 4 vai trò: Admin, Giáo viên, Trưởng bộ môn, Bộ khảo thí.
   Mỗi vai trò có màu, menu, trang tổng quan và thao tác riêng. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { user: null, page: 'home', q: { subject: '', diff: '', type: '' }, create: { subject: '', total: 0, miss: [] }, readAll: false };

/* ================= Cấu hình theo vai trò ================= */
const ROLES = {
  admin:    { name: 'Quản trị viên', icon: '🛡️', desc: 'Tài khoản, môn học, phân công',
              menu: [['home', '▦', 'Tổng quan'], ['users', '👥', 'Quản lý tài khoản'], ['subjects', '📚', 'Môn học'], ['assign', '🔗', 'Phân công môn']] },
  teacher:  { name: 'Giáo viên', icon: '✏️', desc: 'Soạn câu hỏi, tạo đề thi',
              menu: [['home', '▦', 'Tổng quan'], ['questions', '❓', 'Ngân hàng câu hỏi'], ['create', '🧩', 'Tạo đề thi'], ['myexams', '📝', 'Đề của tôi'], ['stats', '📊', 'Thống kê']] },
  approver: { name: 'Trưởng bộ môn', icon: '✅', desc: 'Xem xét và duyệt đề',
              menu: [['home', '▦', 'Tổng quan'], ['pending', '⏳', 'Đề chờ duyệt'], ['history', '🗂️', 'Lịch sử duyệt'], ['stats', '📊', 'Thống kê']] },
  examiner: { name: 'Bộ khảo thí', icon: '🖨️', desc: 'Xuất đề Word, PDF',
              menu: [['home', '▦', 'Tổng quan'], ['approved', '✅', 'Đề đã duyệt'], ['exports', '⬇️', 'Lịch sử xuất'], ['stats', '📊', 'Thống kê']] }
};
const TITLES = {
  home: ['Tổng quan', 'Chào mừng bạn đến với hệ thống quản lý đề thi'], users: ['Quản lý tài khoản', 'Thêm, sửa, khóa và mở khóa tài khoản'],
  subjects: ['Môn học', 'Danh sách môn học trong hệ thống'], assign: ['Phân công môn', 'Người dùng chỉ thấy dữ liệu của môn được phân công'],
  questions: ['Ngân hàng câu hỏi', 'Lọc theo môn, độ khó và loại câu hỏi'], create: ['Tạo đề thi', 'Lập ma trận đề theo chương, loại và độ khó'],
  myexams: ['Đề của tôi', 'Theo dõi trạng thái và gửi duyệt'], pending: ['Đề chờ duyệt', 'Xem xét từng đề rồi duyệt hoặc từ chối'],
  history: ['Lịch sử duyệt', 'Các đề đã được xử lý'], approved: ['Đề đã duyệt', 'Chọn đề để xuất Word hoặc PDF'],
  exports: ['Lịch sử xuất', 'Các lần xuất file gần đây'], stats: ['Thống kê', 'Số liệu câu hỏi và đề thi']
};
const LABEL = { draft: 'Bản nháp', pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Bị từ chối' };
const DIFF = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' };

/* ================= Dữ liệu thật cho Quản trị viên (gọi API .NET) ================= */
const MOCK = { users: DB.users, subjects: DB.subjects, assign: DB.assign, logs: DB.logs };
const roleName = r => (ROLES[r] || {}).name || r;
const mapUser = x => ({ id: x.id, code: x.maNguoiDung || '', username: x.tenDangNhap, fullName: x.hoTen, email: x.email || '', phone: x.soDienThoai || '', role: ROLE_MAP[x.vaiTro] || x.vaiTro, active: x.hoatDong === true });
const mapSubject = x => ({ id: x.id, code: x.maMon, name: x.tenMon, active: x.hoatDong === true });
async function loadUsers() { DB.users = (await API.users.list()).map(mapUser); }
async function loadSubjects() { DB.subjects = (await API.subjects.list()).map(mapSubject); }
async function loadAssign() { const a = {}; (await API.assign.list()).forEach(p => (a[p.nguoiDungId] = a[p.nguoiDungId] || []).push(p.monHocId)); DB.assign = a; }
async function loadAdmin() { DB.users = []; DB.subjects = []; DB.assign = {}; DB.logs = []; await Promise.all([loadUsers(), loadSubjects(), loadAssign()]); }
function useMock() { DB.users = MOCK.users; DB.subjects = MOCK.subjects; DB.assign = MOCK.assign; DB.logs = MOCK.logs; }
/* Chạy một thao tác gọi API: khóa nút trong lúc chờ, báo lỗi bằng toast. Trả về true nếu thành công */
async function run(btn, fn, okMsg) {
  if (btn) btn.disabled = true;
  try { await fn(); if (okMsg) toast(okMsg); return true; }
  catch (ex) {
    if (ex.status === 401 && S.user) { showLogin('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'); return false; }
    toast(ex.message, 'error'); return false;
  } finally { if (btn) btn.disabled = false; }
}

/* ================= Truy vấn dữ liệu theo quyền ================= */
const subj = id => DB.subjects.find(s => s.id === id) || { code: '', name: '' };
const uname = id => (DB.users.find(u => u.id === id) || {}).fullName || '';
const myIds = () => (['admin', 'examiner'].includes(S.user.role) ? DB.subjects.map(s => s.id) : (DB.assign[S.dataId] || []));
const mySubjects = () => DB.subjects.filter(s => s.active && myIds().includes(s.id));
function exams() {
  const r = S.user.role;
  if (r === 'teacher') return DB.exams.filter(e => e.by === S.dataId);
  if (r === 'approver') return DB.exams.filter(e => myIds().includes(e.subjectId));
  return DB.exams;
}
const byStatus = st => exams().filter(e => e.status === st);
const myQuestions = () => DB.questions.filter(q => myIds().includes(q.subjectId));
const badge = st => `<span class="status ${st}">${LABEL[st]}</span>`;
const empty = t => `<div class="empty">📭<p>${t}</p></div>`;
const greet = () => { const h = new Date().getHours(); return (h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối') + ', ' + S.user.fullName + ' 👋'; };
const nextId = () => 'DT' + String(DB.exams.length + 1).padStart(3, '0');
function log(ico, c, text) { DB.logs.unshift({ ico, c, text, time: 'Vừa xong' }); }

/* ================= Tiện ích giao diện ================= */
function toast(msg, type) {
  const el = document.createElement('div'); el.className = 'toast' + (type ? ' ' + type : ''); el.textContent = msg;
  $('#toasts').appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2800);
}
function modal(html) {
  const ov = document.createElement('div'); ov.className = 'overlay';
  ov.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(ov); });
  ov.addEventListener('input', e => { const f = e.target.closest('.field.invalid'); if (f) { f.classList.remove('invalid'); const er = f.querySelector('.err'); if (er) er.remove(); } });
  $('#modalRoot').appendChild(ov);
  const f = $('input,select,textarea', ov); if (f) f.focus();
  return ov;
}
function closeModal(ov) { if (!ov) return; ov.classList.add('closing'); setTimeout(() => ov.remove(), 200); }
const closeTop = () => { const a = $$('.overlay'); closeModal(a[a.length - 1]); };
function confirmBox(msg, ok, label = 'Xác nhận') {
  const ov = modal(`<h2>Xác nhận</h2><p>${esc(msg)}</p><div class="modal-foot"><button class="btn-ghost" data-act="close">Hủy</button><button class="btn-orange sm" id="ok">${label}</button></div>`);
  $('#ok', ov).onclick = () => { closeModal(ov); ok(); };
}
function invalid(field, msg) {
  field.classList.remove('invalid'); void field.offsetWidth; field.classList.add('invalid');
  let e = $('.err', field); if (!e) { e = document.createElement('div'); e.className = 'err'; field.appendChild(e); } e.textContent = msg;
}
function countUp(el, to, pad = 0) {
  const t0 = performance.now(), dur = 800;
  const step = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3)))).padStart(pad, '0'); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function spark(values, color) {
  const w = 200, h = 38, min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const pts = values.map((v, i) => [i * w / (values.length - 1), h - 4 - (v - min) / span * (h - 8)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="--c:${color}" aria-hidden="true"><path class="area" d="${line} L${w} ${h} L0 ${h} Z"/><path class="line" pathLength="1" d="${line}"/></svg>`;
}

/* ================= Khối giao diện dùng chung ================= */
function hero(c) {
  return `<div class="hero"><div class="hero-text"><span class="hero-chip">${c.chip}</span>
    <h1><mark>${c.mark}</mark>${c.h1}</h1>
    <p class="hero-sub"><b>${esc(greet())}</b><br>${c.sub}</p>
    <div class="hero-actions">${c.actions.map((a, i) => `<button class="${i ? 'btn-outline' : 'btn-orange'}" ${a.act ? `data-act="${a.act}"` : `data-go="${a.go}"`}>${a.label}</button>`).join('')}</div>
    <div class="hero-stats">${c.stats.map(s => `<div><b data-n="${s[0]}">0</b><small>${s[1]}</small></div>`).join('')}</div></div>
    <div class="hero-visual" aria-hidden="true"><div class="ring"></div><div class="planet"></div><div class="cap">${c.cap}</div>
    ${c.tags.map((t, i) => `<span class="tag t${i + 1}">${t}</span>`).join('')}
    <div class="sheet"><b>${c.sheet[0]}</b><small>${c.sheet[1]}</small><div class="bar"><i></i></div></div></div></div>`;
}
const statCard = (i, s) => `<div class="stat-card" style="--i:${i}"><div class="stat-top"><div class="stat-icon ${s.c}">${s.ico}</div>${s.t ? `<span class="trend ${s.up === false ? 'down' : 'up'}">${s.up === false ? '▼' : '▲'} ${s.t}</span>` : ''}</div>
  <div class="stat-label">${s.label}</div><div class="stat-number" data-n="${s.n}" data-pad="${s.pad || 0}">0</div><div class="stat-note">${s.note}</div>${s.s ? spark(s.s, s.color) : ''}</div>`;
const statsRow = list => `<div class="stats-grid">${list.map((s, i) => statCard(i, s)).join('')}</div>`;
const panel = (title, sub, body, head = '') => `<div class="panel"><div class="panel-head"><div><h3>${title}</h3><p>${sub}</p></div>${head}</div>${body}</div>`;
const section = (title, sub, btn = '') => `<div class="section-heading"><div><h2>${title}</h2><p>${sub}</p></div>${btn}</div>`;
const table = (cols, rows) => `<div class="table-card"><div class="table-scroll"><table><thead><tr>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr style="--i:${i}">${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
const timeline = items => `<ul class="timeline">${items.map((a, i) => `<li class="tl-item" style="--i:${i}"><span class="tl-ico ${a.c}">${a.ico}</span><div><p>${a.text}</p><small>${a.time}</small></div></li>`).join('')}</ul>`;
function hbars(rows) {
  const max = Math.max(1, ...rows.map(r => r.e + r.m + r.h));
  return `<div class="hbars">${rows.map((s, i) => { const t = s.e + s.m + s.h; return `<div class="hbar"><span class="name">${esc(s.name)}</span><div class="bar-track"><div class="seg-bar" style="--w:${t / max * 100}%;--i:${i}"><span class="easy" style="flex:${s.e}" title="Dễ: ${s.e}"></span><span class="mid" style="flex:${s.m}" title="Trung bình: ${s.m}"></span><span class="hard" style="flex:${s.h}" title="Khó: ${s.h}"></span></div></div><span class="val">${t}</span></div>`; }).join('')}</div>`;
}
const legend = '<div class="legend"><span><i class="lg easy"></i>Dễ</span><span><i class="lg mid"></i>TB</span><span><i class="lg hard"></i>Khó</span></div>';
function donut(items, label) {
  const total = items.reduce((a, s) => a + s.n, 0) || 1, r = 56, C = 2 * Math.PI * r; let off = 0;
  const arcs = items.map((s, i) => { const len = s.n / total * C; const el = `<circle class="arc" cx="75" cy="75" r="${r}" stroke="${s.color}" stroke-dasharray="${Math.max(len - 3, 0)} ${C}" stroke-dashoffset="${-off}" style="animation-delay:${i * 150 + 200}ms"><title>${s.label}: ${s.n}</title></circle>`; off += len; return el; }).join('');
  return `<div class="donut-wrap"><div class="donut"><svg viewBox="0 0 150 150"><circle class="bg" cx="75" cy="75" r="${r}"/>${arcs}</svg><div class="donut-center"><b>${items.reduce((a, s) => a + s.n, 0)}</b><small>${label}</small></div></div>
    <ul class="donut-legend">${items.map(s => `<li><i style="background:${s.color}"></i>${s.label}<b>${s.n}</b></li>`).join('')}</ul></div>`;
}
function subjectBars(list) {
  const qs = myQuestions();
  return hbars(list.map(s => { const q = qs.filter(x => x.subjectId === s.id); return { name: s.name, e: q.filter(x => x.difficulty === 'easy').length, m: q.filter(x => x.difficulty === 'medium').length, h: q.filter(x => x.difficulty === 'hard').length }; }));
}
const queueItem = e => `<div class="item queue" data-id="${e.id}"><div class="queue-main"><b>${esc(e.name)}</b><small>${esc(subj(e.subjectId).name)} · ${esc(uname(e.by))} · ${e.q} câu · gửi ${e.sent}</small></div>
  <div class="queue-act"><button class="btn-ghost sm" data-act="exam-view" data-id="${e.id}">Xem</button><button class="btn-ok sm" data-act="exam-approve" data-id="${e.id}">✓ Duyệt</button><button class="btn-no sm" data-act="exam-reject" data-id="${e.id}">✕ Từ chối</button></div></div>`;
const readyCard = e => `<div class="item ready"><div class="ready-ico">📄</div><div class="ready-main"><b>${esc(e.name)}</b><small>${esc(subj(e.subjectId).name)} · ${e.q} câu · ${e.min} phút</small><small>Duyệt bởi ${esc(e.reviewer || '')}</small></div><button class="btn-orange sm" data-act="export" data-id="${e.id}">⬇ Xuất đề</button></div>`;

/* ================= Trang tổng quan theo vai trò ================= */
const HOME = {
  admin() {
    const us = DB.users, locked = us.filter(u => !u.active).length, n = r => us.filter(u => u.role === r).length;
    return hero({ chip: '🛡️ Quản trị hệ thống', mark: 'Quản trị', h1: ' tài khoản, môn học và phân công', sub: `Hiện có <b>${us.length}</b> tài khoản, trong đó <b>${locked}</b> đang bị khóa.`,
        actions: [{ label: '+ Thêm tài khoản', act: 'user-add' }, { label: 'Phân công môn →', go: 'assign' }], stats: [[us.length, 'tài khoản'], [DB.subjects.length, 'môn học'], [locked, 'bị khóa']],
        cap: '🛡️', tags: ['Phân quyền', 'Môn học', 'Tài khoản'], sheet: ['👤 Tài khoản mới', 'Chờ phân công môn'] })
      + statsRow([{ ico: '👥', c: 'purple', label: 'Tổng tài khoản', n: us.length, note: 'Mọi vai trò'},
          { ico: '✏️', c: 'blue', label: 'Giáo viên', n: n('teacher'), note: 'Đang soạn đề' },
          { ico: '📚', c: 'orange', label: 'Môn học hoạt động', n: DB.subjects.filter(s => s.active).length, note: 'Đang dùng' },
          { ico: '🔒', c: 'green', label: 'Tài khoản bị khóa', n: locked, note: 'Cần xem lại', up: false, t: locked ? '!' : '', pad: 2 }])
      + `<div class="two-col">${panel('Tài khoản theo vai trò', `${us.length} tài khoản`, donut([{ label: 'Admin', n: n('admin'), color: '#ffb938' }, { label: 'Giáo viên', n: n('teacher'), color: '#67e8f9' }, { label: 'Trưởng bộ môn', n: n('approver'), color: '#fb923c' }, { label: 'Bộ khảo thí', n: n('examiner'), color: '#86efac' }], 'tài khoản'))}
         ${panel('Thao tác trong phiên này', 'Những việc bạn vừa thực hiện', DB.logs.length ? timeline(DB.logs.slice(0, 5)) : empty('Chưa có thao tác nào'))}</div>`
      + section('Tài khoản gần đây', 'Khóa hoặc mở khóa nhanh', '<button class="primary-btn" data-act="user-add">+ Thêm tài khoản</button>') + usersTable(us.slice(-5).reverse());
  },
  teacher() {
    const qs = myQuestions(), my = exams(), rej = byStatus('rejected'), subs = mySubjects();
    return hero({ chip: '✏️ Giáo viên', mark: 'Soạn đề', h1: ' từ ngân hàng câu hỏi của bạn', sub: `Bạn có <b>${qs.length}</b> câu hỏi và <b>${rej.length}</b> đề cần chỉnh sửa.`,
        actions: [{ label: '+ Thêm câu hỏi', act: 'q-add' }, { label: 'Tạo đề thi →', go: 'create' }], stats: [[qs.length, 'câu hỏi'], [my.length, 'đề đã tạo'], [rej.length, 'cần sửa']],
        cap: '✏️', tags: ['Ngân hàng câu hỏi', 'Ma trận đề', 'Gửi duyệt'], sheet: ['📝 Ma trận đề', 'Chương 1-3 · 30 câu'] })
      + statsRow([{ ico: '❓', c: 'blue', label: 'Câu hỏi của tôi', n: qs.length, note: `${subs.length} môn phụ trách`, t: '+12', s: [40, 48, 55, 60, 66, 70, qs.length], color: '#38bdf8' },
          { ico: '📄', c: 'purple', label: 'Đề nháp', n: byStatus('draft').length, note: 'Chưa gửi duyệt', pad: 2 },
          { ico: '⏳', c: 'orange', label: 'Chờ duyệt', n: byStatus('pending').length, note: 'Đang chờ trưởng bộ môn', pad: 2 },
          { ico: '✕', c: 'green', label: 'Bị từ chối', n: rej.length, note: 'Cần sửa và gửi lại', up: false, t: rej.length ? 'Sửa ngay' : '', pad: 2 }])
      + (rej.length ? `<div class="alert-panel"><h3>⚠️ Đề bị từ chối cần chỉnh sửa</h3>${rej.map(e => `<div class="item reject"><div><b>${esc(e.name)}</b><small>Lý do: ${esc(e.reason)}</small></div><button class="btn-orange sm" data-act="exam-send" data-id="${e.id}">Sửa xong, gửi lại</button></div>`).join('')}</div>` : '')
      + `<div class="two-col wide-left">${panel('Câu hỏi theo môn', 'Chia theo độ khó', subjectBars(subs), legend)}
         ${panel('Lối tắt', 'Việc hay làm', `<div class="tiles"><button class="tile" data-go="questions">❓<b>Câu hỏi</b></button><button class="tile" data-act="q-add">＋<b>Thêm câu</b></button><button class="tile" data-go="create">🧩<b>Tạo đề</b></button><button class="tile" data-go="myexams">📝<b>Đề của tôi</b></button></div>`)}</div>`
      + section('Đề của tôi', 'Theo dõi trạng thái các đề bạn soạn') + myExamsTable(my.slice(0, 5));
  },
  approver() {
    const p = byStatus('pending'), a = byStatus('approved'), r = byStatus('rejected'), rate = a.length + r.length ? Math.round(a.length / (a.length + r.length) * 100) : 0;
    const week = DB.weekReviews, days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'], max = Math.max(...week);
    return hero({ chip: '✅ Trưởng bộ môn', mark: 'Duyệt đề', h1: ' đảm bảo chất lượng trước kỳ thi', sub: `Có <b>${p.length} đề</b> đang chờ bạn xem xét.`,
        actions: [{ label: 'Duyệt ngay →', go: 'pending' }, { label: 'Lịch sử duyệt', go: 'history' }], stats: [[p.length, 'chờ duyệt'], [a.length, 'đã duyệt'], [r.length, 'từ chối']],
        cap: '✅', tags: ['Chờ duyệt', 'Kiểm tra đáp án', 'Phản hồi'], sheet: ['📋 Giữa kỳ Java', 'Chờ duyệt · 30 câu'] })
      + statsRow([{ ico: '⏳', c: 'orange', label: 'Chờ duyệt', n: p.length, note: 'Cần xử lý', t: p.length ? 'Mới' : '', pad: 2 },
          { ico: '✓', c: 'green', label: 'Đã duyệt', n: a.length, note: 'Trong môn phụ trách', s: [1, 2, 2, 3, 4, 4, a.length], color: '#4ade80' },
          { ico: '✕', c: 'purple', label: 'Từ chối', n: r.length, note: 'Đã trả lại giáo viên', pad: 2 },
          { ico: '📈', c: 'blue', label: 'Tỉ lệ duyệt (%)', n: rate, note: 'Duyệt / đã xử lý' }])
      + `<div class="two-col wide-left">${panel('Hàng đợi duyệt', `${p.length} đề đang chờ`, p.length ? `<div class="list">${p.slice(0, 4).map(queueItem).join('')}</div>` : empty('🎉 Không còn đề nào chờ duyệt'), '<button class="link" data-go="pending">Xem tất cả</button>')}
         ${panel('Đề đã xử lý 7 ngày', 'Số đề mỗi ngày', `<div class="cols">${week.map((v, i) => `<div class="col"><span class="col-bar" style="--h:${v / max * 100}%;--i:${i}"><em>${v}</em></span><small>${days[i]}</small></div>`).join('')}</div>`)}</div>`;
  },
  examiner() {
    const ready = byStatus('approved'), ex = DB.exports, codes = ex.reduce((a, e) => a + e.codes, 0);
    return hero({ chip: '🖨️ Bộ khảo thí', mark: 'Xuất đề', h1: ' Word, PDF cho kỳ thi', sub: `Có <b>${ready.length} đề</b> đã duyệt, sẵn sàng để xuất.`,
        actions: [{ label: '⬇ Xuất đề ngay', go: 'approved' }, { label: 'Lịch sử xuất', go: 'exports' }], stats: [[ready.length, 'đề sẵn sàng'], [ex.length, 'lần xuất'], [codes, 'mã đề']],
        cap: '🖨️', tags: ['Word (.docx)', 'PDF A4', 'Nhiều mã đề'], sheet: ['📄 Cuối kỳ CSDL', 'Đã duyệt · 4 mã đề'] })
      + statsRow([{ ico: '✅', c: 'green', label: 'Đề sẵn sàng xuất', n: ready.length, note: 'Đã được duyệt', s: [1, 2, 2, 3, 3, 4, ready.length], color: '#4ade80' },
          { ico: '⬇️', c: 'blue', label: 'Lần xuất tuần này', n: ex.length, note: 'Word và PDF', t: '+1', s: [0, 1, 1, 1, 2, 2, ex.length], color: '#38bdf8' },
          { ico: '🔀', c: 'purple', label: 'Mã đề đã tạo', n: codes, note: 'Trộn câu hỏi' },
          { ico: '📚', c: 'orange', label: 'Môn có đề', n: new Set(ready.map(e => e.subjectId)).size, note: 'Đã sẵn sàng' }])
      + `<div class="two-col wide-left">${panel('Đề sẵn sàng xuất', `${ready.length} đề đã duyệt`, ready.length ? `<div class="list">${ready.map(readyCard).join('')}</div>` : empty('Chưa có đề nào được duyệt'))}
         ${panel('Lịch sử xuất file', 'Gần đây nhất', timeline(ex.map(e => ({ ico: '⬇', c: 'info', text: `<b>${esc(e.by)}</b> xuất <b>${esc(e.exam)}</b> (${e.fmt}, ${e.codes} mã)`, time: e.time }))))}</div>`;
  }
};

/* ================= Bảng dùng lại ================= */
function usersTable(list) {
  if (!list.length) return `<div class="table-card">${empty('Chưa có tài khoản nào')}</div>`;
  return table(['Mã', 'Tên đăng nhập', 'Họ tên', 'Email', 'Vai trò', 'Trạng thái', ''], list.map(u => [esc(u.code), `<span class="code">${esc(u.username)}</span>`, esc(u.fullName), esc(u.email), esc(roleName(u.role)),
    `<span class="status ${u.active ? 'approved' : 'rejected'}">${u.active ? 'Hoạt động' : 'Bị khóa'}</span>`,
    `<div class="row-actions"><button data-act="user-edit" data-id="${u.id}" title="Sửa">✏️</button><button data-act="user-lock" data-id="${u.id}" title="${u.active ? 'Khóa' : 'Mở khóa'}">${u.active ? '🔒' : '🔓'}</button></div>`]));
}
function myExamsTable(list) {
  if (!list.length) return `<div class="table-card">${empty('Bạn chưa có đề nào')}</div>`;
  return table(['Mã đề', 'Tên đề thi', 'Môn học', 'Số câu', 'Trạng thái', ''], list.map(e => [`<span class="code">${e.id}</span>`,
    esc(e.name) + (e.status === 'rejected' ? `<small class="why">Lý do: ${esc(e.reason)}</small>` : ''), esc(subj(e.subjectId).name), e.q, badge(e.status),
    `<div class="row-actions">${['draft', 'rejected'].includes(e.status) ? `<button data-act="exam-send" data-id="${e.id}" title="Gửi duyệt">📤</button>` : ''}${e.status === 'approved' ? `<button data-act="exam-copy" data-id="${e.id}" title="Sao chép">📋</button>` : ''}</div>`]));
}

/* ================= Các trang chức năng ================= */
const VIEWS = {
  home: () => HOME[S.user.role](),
  users: () => section('Tài khoản', `${DB.users.length} tài khoản trong hệ thống`, '<button class="primary-btn" data-act="user-add">+ Thêm tài khoản</button>') + usersTable(DB.users),
  subjects: () => section('Môn học', `${DB.subjects.length} môn học trong hệ thống`, '<button class="primary-btn" data-act="subject-add">+ Thêm môn</button>')
    + (DB.subjects.length ? table(['Mã môn', 'Tên môn', 'Trạng thái', ''], DB.subjects.map(s => [`<span class="code">${esc(s.code)}</span>`, esc(s.name),
      `<span class="status ${s.active ? 'approved' : 'rejected'}">${s.active ? 'Hoạt động' : 'Ngừng hoạt động'}</span>`,
      `<div class="row-actions"><button data-act="subject-edit" data-id="${s.id}" title="Sửa">✏️</button><button data-act="subject-lock" data-id="${s.id}" title="${s.active ? 'Ngừng hoạt động' : 'Mở lại'}">${s.active ? '🔒' : '🔓'}</button></div>`])) : `<div class="table-card">${empty('Chưa có môn học nào')}</div>`),
  assign() {
    const staff = DB.users.filter(u => ['teacher', 'approver'].includes(u.role));
    if (!staff.length) return `<div class="panel">${empty('Chưa có giáo viên hay trưởng bộ môn nào để phân công')}</div>`;
    if (!staff.some(u => u.id == S.asUser)) S.asUser = staff[0].id;
    return `<div class="panel"><div class="field"><label>Chọn người dùng</label><select id="as-user">${staff.map(u => `<option value="${u.id}" ${u.id == S.asUser ? 'selected' : ''}>${esc(u.fullName)} (${roleName(u.role)})</option>`).join('')}</select></div><label class="lbl">Môn phụ trách</label><div id="as-list" class="checks"></div><div class="modal-foot left"><button class="btn-orange sm" data-act="assign-save">Lưu phân công</button></div></div>`;
  },
  questions() {
    const subs = mySubjects(); if (!subs.length) return empty('Bạn chưa được phân công môn nào.');
    if (!subs.some(s => s.id == S.q.subject)) S.q.subject = subs[0].id;
    return section('Ngân hàng câu hỏi', 'Lọc theo môn, độ khó và loại', '<button class="primary-btn" data-act="q-add">+ Thêm câu hỏi</button>')
      + `<div class="toolbar"><select id="f-subject">${subs.map(s => `<option value="${s.id}" ${s.id == S.q.subject ? 'selected' : ''}>${esc(s.code)} - ${esc(s.name)}</option>`).join('')}</select>
         <select id="f-diff"><option value="">Mọi độ khó</option>${Object.entries(DIFF).map(([k, v]) => `<option value="${k}" ${S.q.diff === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
         <select id="f-type"><option value="">Mọi loại</option><option value="mcq" ${S.q.type === 'mcq' ? 'selected' : ''}>Trắc nghiệm</option><option value="essay" ${S.q.type === 'essay' ? 'selected' : ''}>Tự luận</option></select></div><div id="q-table"></div>`;
  },
  create: viewCreate,
  myexams: () => myExamsTable(exams()),
  pending() { const p = byStatus('pending'); return p.length ? `<div class="list big">${p.map(queueItem).join('')}</div>` : `<div class="panel">${empty('🎉 Không còn đề nào chờ duyệt')}</div>`; },
  history() {
    const l = exams().filter(e => ['approved', 'rejected'].includes(e.status));
    return l.length ? table(['Mã đề', 'Tên đề thi', 'Môn học', 'Giáo viên', 'Kết quả'], l.map(e => [`<span class="code">${e.id}</span>`, esc(e.name) + (e.status === 'rejected' ? `<small class="why">Lý do: ${esc(e.reason)}</small>` : ''), esc(subj(e.subjectId).name), esc(uname(e.by)), badge(e.status)])) : `<div class="panel">${empty('Chưa có đề nào được xử lý')}</div>`;
  },
  approved() { const r = byStatus('approved'); return r.length ? `<div class="list big">${r.map(readyCard).join('')}</div>` : `<div class="panel">${empty('Chưa có đề nào được duyệt')}</div>`; },
  exports: () => DB.exports.length ? table(['Đề thi', 'Định dạng', 'Số mã đề', 'Người xuất', 'Thời gian'], DB.exports.map(e => [esc(e.exam), e.fmt, e.codes, esc(e.by), e.time])) : `<div class="panel">${empty('Chưa có lần xuất nào')}</div>`,
  stats() {
    const l = exams(), st = [['draft', 'Bản nháp', '#38bdf8'], ['pending', 'Chờ duyệt', '#fbbf24'], ['approved', 'Đã duyệt', '#4ade80'], ['rejected', 'Bị từ chối', '#fb7185']];
    return `<div class="two-col wide-left">${panel('Câu hỏi theo môn', 'Chia theo độ khó', subjectBars(mySubjects().length ? mySubjects() : DB.subjects.filter(s => s.active)), legend)}
      ${panel('Đề thi theo trạng thái', `${l.length} đề`, donut(st.map(s => ({ label: s[1], n: l.filter(e => e.status === s[0]).length, color: s[2] })), 'đề thi'))}</div>`;
  }
};

function viewCreate() {
  const subs = mySubjects(); if (!subs.length) return empty('Bạn chưa được phân công môn nào.');
  if (!subs.some(s => s.id == S.create.subject)) S.create.subject = subs[0].id;
  const chs = DB.chapters.filter(c => c.subjectId == S.create.subject);
  const have = (c, t, d) => DB.questions.filter(q => q.chapterId === c.id && q.type === t && q.difficulty === d).length;
  const D = [['easy', 'Dễ'], ['medium', 'TB'], ['hard', 'Khó']];
  return `<div class="panel"><div class="row"><div class="field"><label>Môn học</label><select id="e-subject">${subs.map(s => `<option value="${s.id}" ${s.id == S.create.subject ? 'selected' : ''}>${esc(s.code)} - ${esc(s.name)}</option>`).join('')}</select></div>
    <div class="field"><label>Tiêu đề đề thi</label><input id="e-title" placeholder="VD: Giữa kỳ - Đề 1"></div><div class="field"><label>Thời gian (phút)</label><input id="e-min" type="number" min="5" value="60"></div></div>
    <h3 class="mt">Ma trận đề <span class="muted">(số nhỏ bên dưới là số câu hiện có)</span></h3>
    <div class="table-card"><div class="table-scroll"><table class="matrix"><thead><tr><th rowspan="2">Chương</th><th colspan="3">Trắc nghiệm</th><th colspan="3">Tự luận</th></tr><tr>${D.map(d => `<th>${d[1]}</th>`).join('')}${D.map(d => `<th>${d[1]}</th>`).join('')}</tr></thead><tbody>
    ${chs.map(c => `<tr data-ch="${c.id}"><td>${esc(c.name)}</td>${['mcq', 'essay'].map(t => D.map(d => `<td><input type="number" min="0" value="0" data-t="${t}" data-d="${d[0]}" data-have="${have(c, t, d[0])}"><small class="have">có ${have(c, t, d[0])}</small></td>`).join('')).join('')}</tr>`).join('')}</tbody></table></div></div>
    <div id="m-sum" class="sum"></div>
    <div class="modal-foot left"><button class="btn-ghost" data-act="exam-save" data-send="0">Lưu nháp</button><button class="btn-orange sm" data-act="exam-save" data-send="1">Lưu và gửi duyệt</button></div></div>`;
}

/* ================= Gắn sự kiện sau khi vẽ trang ================= */
const BIND = {
  assign(root) {
    const sel = $('#as-user', root), list = $('#as-list', root); if (!sel) return;
    const draw = () => { const cur = DB.assign[+sel.value] || []; list.innerHTML = DB.subjects.map(s => `<label class="check"><input type="checkbox" value="${s.id}" ${cur.includes(s.id) ? 'checked' : ''}><span>${esc(s.code)} - ${esc(s.name)}${s.active ? '' : ' (ngừng hoạt động)'}</span></label>`).join(''); };
    sel.onchange = () => { S.asUser = sel.value; draw(); }; draw();
  },
  questions(root) {
    const draw = () => {
      let l = DB.questions.filter(q => q.subjectId == S.q.subject && (!S.q.diff || q.difficulty === S.q.diff) && (!S.q.type || q.type === S.q.type));
      $('#q-table', root).innerHTML = l.length ? table(['Nội dung', 'Chương', 'Loại', 'Độ khó', ''], l.slice(0, 14).map(q => [esc(q.content), esc((DB.chapters.find(c => c.id === q.chapterId) || {}).name), q.type === 'mcq' ? 'Trắc nghiệm' : 'Tự luận',
        `<span class="badge ${q.difficulty}">${DIFF[q.difficulty]}</span>`, `<div class="row-actions"><button data-act="q-del" data-id="${q.id}" title="Xóa">🗑</button></div>`])) + `<p class="muted mt">Hiển thị ${Math.min(14, l.length)} / ${l.length} câu</p>` : `<div class="panel">${empty('Không có câu hỏi phù hợp')}</div>`;
    };
    BIND.questions.draw = draw; draw();
    $('#f-subject', root).onchange = e => { S.q.subject = e.target.value; draw(); };
    $('#f-diff', root).onchange = e => { S.q.diff = e.target.value; draw(); };
    $('#f-type', root).onchange = e => { S.q.type = e.target.value; draw(); };
  },
  create(root) {
    if (!$('#m-sum', root)) return;
    const sum = () => {
      let n = 0; const miss = [];
      $$('.matrix tbody input', root).forEach(i => {
        const v = +i.value || 0; n += v; const bad = v > +i.dataset.have; i.parentElement.classList.toggle('short', bad);
        if (bad) miss.push(`${DB.chapters.find(c => c.id == i.closest('tr').dataset.ch).name} · ${i.dataset.t === 'mcq' ? 'Trắc nghiệm' : 'Tự luận'} · ${{ easy: 'Dễ', medium: 'TB', hard: 'Khó' }[i.dataset.d]} (thiếu ${v - i.dataset.have})`);
      });
      S.create.total = n; S.create.miss = miss;
      $('#m-sum', root).innerHTML = `<b>Tổng: ${n} câu</b>` + (miss.length ? `<div class="warn-txt">⚠ Ngân hàng chưa đủ câu:<br>${miss.map(esc).join('<br>')}</div>` : '');
    };
    $$('.matrix input', root).forEach(i => i.oninput = sum); sum();
    $('#e-subject', root).onchange = e => { S.create.subject = e.target.value; render(); };
  }
};

/* ================= Hộp thoại ================= */
function userForm(id) {
  const u = id ? DB.users.find(x => x.id === +id) : null, edit = !!u, v = k => esc(u ? u[k] : '');
  const ov = modal(`<h2>${edit ? 'Sửa tài khoản' : 'Thêm tài khoản'}</h2>
    <div class="row"><div class="field"><label>Mã người dùng</label><input id="u-code" maxlength="30" value="${v('code')}" ${edit ? 'disabled' : ''}></div>
    <div class="field"><label>Tên đăng nhập</label><input id="u-name" maxlength="50" value="${v('username')}" ${edit ? 'disabled' : ''}></div></div>
    ${edit ? '' : '<div class="field"><label>Mật khẩu</label><input id="u-pass" type="password" autocomplete="new-password"></div>'}
    <div class="field"><label>Họ tên</label><input id="u-full" maxlength="100" value="${v('fullName')}"></div>
    <div class="row"><div class="field"><label>Email</label><input id="u-mail" maxlength="150" value="${v('email')}"></div>
    <div class="field"><label>Số điện thoại</label><input id="u-tel" maxlength="20" value="${v('phone')}"></div></div>
    <div class="field"><label>Vai trò</label><select id="u-role">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${u && u.role === k ? 'selected' : ''}>${r.name}</option>`).join('')}</select></div>
    <div class="modal-foot"><button class="btn-ghost" data-act="close">Hủy</button><button class="btn-orange sm" id="u-ok">Lưu</button></div>`);
  $('#u-ok', ov).onclick = async e => {
    const code = $('#u-code', ov), name = $('#u-name', ov), pass = $('#u-pass', ov), full = $('#u-full', ov), mail = $('#u-mail', ov), role = $('#u-role', ov); let bad = false;
    const need = (el, m) => { if (!el.value.trim()) { invalid(el.parentElement, m); bad = true; } };
    if (!edit) { need(code, 'Nhập mã người dùng'); need(name, 'Nhập tên đăng nhập'); need(pass, 'Nhập mật khẩu'); }
    need(full, 'Nhập họ tên');
    if (!mail.value.trim()) { invalid(mail.parentElement, 'Nhập email'); bad = true; } else if (!/^\S+@\S+\.\S+$/.test(mail.value.trim())) { invalid(mail.parentElement, 'Email không hợp lệ'); bad = true; }
    if (edit && u.id === S.user.id && role.value !== S.user.role) { invalid(role.parentElement, 'Không thể tự đổi vai trò của chính mình'); bad = true; }
    if (bad) return;
    const body = { hoTen: full.value.trim(), email: mail.value.trim(), soDienThoai: $('#u-tel', ov).value.trim(), vaiTro: ROLE_REV[role.value] };
    if (!edit) Object.assign(body, { maNguoiDung: code.value.trim(), tenDangNhap: name.value.trim(), matKhau: pass.value });
    const ok = await run(e.currentTarget, async () => { if (edit) await API.users.edit(u.id, body); else await API.users.add(body); await loadUsers(); }, edit ? 'Đã cập nhật tài khoản' : 'Đã thêm tài khoản');
    if (ok) { log(edit ? '✏️' : '＋', 'info', `<b>${esc(S.user.fullName)}</b> ${edit ? 'sửa' : 'tạo'} tài khoản <b>${esc(edit ? u.username : body.tenDangNhap)}</b>`); closeModal(ov); render(); }
  };
}
function subjectForm(id) {
  const m = id ? DB.subjects.find(x => x.id === +id) : null, edit = !!m;
  const ov = modal(`<h2>${edit ? 'Sửa môn học' : 'Thêm môn học'}</h2><div class="field"><label>Mã môn</label><input id="s-code" maxlength="20" value="${esc(m ? m.code : '')}"></div><div class="field"><label>Tên môn</label><input id="s-name" maxlength="100" value="${esc(m ? m.name : '')}"></div>
    <div class="modal-foot"><button class="btn-ghost" data-act="close">Hủy</button><button class="btn-orange sm" id="s-ok">Lưu</button></div>`);
  $('#s-ok', ov).onclick = async e => {
    const c = $('#s-code', ov), n = $('#s-name', ov); let bad = false;
    if (!c.value.trim()) { invalid(c.parentElement, 'Nhập mã môn'); bad = true; }
    if (!n.value.trim()) { invalid(n.parentElement, 'Nhập tên môn'); bad = true; }
    if (bad) return;
    const body = { maMon: c.value.trim(), tenMon: n.value.trim() };
    const ok = await run(e.currentTarget, async () => { if (edit) await API.subjects.edit(m.id, body); else await API.subjects.add(body); await loadSubjects(); }, edit ? 'Đã cập nhật môn học' : 'Đã thêm môn học');
    if (ok) { log('📚', 'warn', `<b>${esc(S.user.fullName)}</b> ${edit ? 'sửa' : 'thêm'} môn học <b>${esc(body.tenMon)}</b>`); closeModal(ov); render(); }
  };
}
function questionForm() {
  const subs = mySubjects(); if (!subs.length) return toast('Bạn chưa được phân công môn nào', 'warn');
  const first = S.q.subject && subs.some(s => s.id == S.q.subject) ? +S.q.subject : subs[0].id;
  const chOpts = sid => DB.chapters.filter(c => c.subjectId == sid).map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  const ov = modal(`<h2>Thêm câu hỏi</h2><div class="row"><div class="field"><label>Môn học</label><select id="q-sub">${subs.map(s => `<option value="${s.id}" ${s.id === first ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
    <div class="field"><label>Chương</label><select id="q-ch">${chOpts(first)}</select></div></div>
    <div class="row"><div class="field"><label>Loại</label><select id="q-type"><option value="mcq">Trắc nghiệm</option><option value="essay">Tự luận</option></select></div>
    <div class="field"><label>Độ khó</label><select id="q-diff">${Object.entries(DIFF).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div></div>
    <div class="field"><label>Nội dung câu hỏi</label><textarea id="q-text" rows="3"></textarea></div>
    <div class="modal-foot"><button class="btn-ghost" data-act="close">Hủy</button><button class="btn-orange sm" id="q-ok">Lưu</button></div>`);
  $('#q-sub', ov).onchange = e => { $('#q-ch', ov).innerHTML = chOpts(e.target.value); };
  $('#q-ok', ov).onclick = () => {
    const t = $('#q-text', ov); if (!t.value.trim()) return invalid(t.parentElement, 'Nhập nội dung câu hỏi');
    DB.questions.unshift({ id: Date.now(), subjectId: +$('#q-sub', ov).value, chapterId: +$('#q-ch', ov).value, type: $('#q-type', ov).value, difficulty: $('#q-diff', ov).value, content: t.value.trim() });
    S.q.subject = $('#q-sub', ov).value; closeModal(ov); toast('Đã thêm câu hỏi'); render();
  };
}
function examView(e) {
  const qs = DB.questions.filter(q => q.subjectId === e.subjectId).slice(0, 6);
  modal(`<h2>${esc(e.name)}</h2><p class="muted">${esc(subj(e.subjectId).name)} · ${e.min} phút · ${e.q} câu · ${esc(uname(e.by))}</p><div class="qlist">${qs.map((q, i) => `<div class="qrow"><b>Câu ${i + 1}.</b> ${esc(q.content)} <span class="badge ${q.difficulty}">${DIFF[q.difficulty]}</span></div>`).join('')}</div><p class="muted">Hiển thị ${qs.length} / ${e.q} câu</p>
    <div class="modal-foot">${e.status === 'pending' && S.user.role === 'approver' ? `<button class="btn-no sm" data-act="exam-reject" data-id="${e.id}">✕ Từ chối</button><button class="btn-ok sm" data-act="exam-approve" data-id="${e.id}">✓ Duyệt</button>` : ''}<button class="btn-ghost" data-act="close">Đóng</button></div>`);
}
function rejectForm(e) {
  const ov = modal(`<h2>Từ chối đề thi</h2><p class="muted">${esc(e.name)}</p><div class="field"><label>Lý do (bắt buộc)</label><textarea id="r-reason" rows="3"></textarea></div>
    <div class="modal-foot"><button class="btn-ghost" data-act="close">Hủy</button><button class="btn-no sm" id="r-ok">Từ chối đề</button></div>`);
  $('#r-ok', ov).onclick = () => {
    const r = $('#r-reason', ov); if (!r.value.trim()) return invalid(r.parentElement, 'Phải nhập lý do từ chối');
    e.status = 'rejected'; e.reason = r.value.trim(); e.reviewer = S.user.fullName; DB.weekReviews[6]++;
    $$('.overlay').forEach(closeModal); toast('Đã từ chối, giáo viên sẽ thấy lý do', 'warn'); render();
  };
}
function exportForm(e) {
  const ov = modal(`<h2>Xuất đề thi</h2><p class="muted">${esc(e.name)}</p><div class="row"><div class="field"><label>Định dạng</label><select id="x-fmt"><option>Word</option><option>PDF</option></select></div>
    <div class="field"><label>Nội dung</label><select id="x-kind"><option>Đề thi</option><option>Đáp án</option><option>Cả hai</option></select></div><div class="field"><label>Số mã đề</label><input id="x-n" type="number" min="1" max="12" value="2"></div></div>
    <div id="x-prog" class="progress" hidden><i></i></div><div class="modal-foot"><button class="btn-ghost" data-act="close">Đóng</button><button class="btn-orange sm" id="x-ok">⬇ Tải xuống</button></div>`);
  $('#x-ok', ov).onclick = ev => {
    const n = +$('#x-n', ov).value; if (!(n >= 1 && n <= 12)) return invalid($('#x-n', ov).parentElement, 'Từ 1 đến 12 mã đề');
    $('#x-prog', ov).hidden = false; ev.target.disabled = true; ev.target.textContent = 'Đang tạo file...';
    requestAnimationFrame(() => $('#x-prog i', ov).style.setProperty('--w', '100%'));
    setTimeout(() => { DB.exports.unshift({ exam: e.name, fmt: $('#x-fmt', ov).value, codes: n, by: S.user.fullName, time: 'Vừa xong' }); closeModal(ov); toast(`Đã tạo file ${$('#x-fmt', ov).value} (${n} mã đề)`); render(); }, 900);
  };
}

/* ================= Hành động ================= */
const find = id => DB.exams.find(e => e.id === id);
const ACTIONS = {
  close: closeTop,
  'user-add': () => userForm(), 'user-edit': userForm, 'subject-add': () => subjectForm(), 'subject-edit': subjectForm, 'q-add': questionForm,
  'user-lock': async id => {
    const u = DB.users.find(x => x.id === +id); if (!u) return;
    if (u.id === S.user.id) return toast('Không thể tự khóa chính mình', 'warn');
    const to = !u.active;
    const ok = await run(null, async () => { await (to ? API.users.unlock(u.id) : API.users.lock(u.id)); await loadUsers(); }, to ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản');
    if (ok) { log(to ? '🔓' : '🔒', to ? 'ok' : 'bad', `<b>${esc(S.user.fullName)}</b> ${to ? 'mở khóa' : 'khóa'} tài khoản <b>${esc(u.username)}</b>`); render(); }
  },
  'subject-lock': async id => {
    const m = DB.subjects.find(x => x.id === +id); if (!m) return; const to = !m.active;
    const ok = await run(null, async () => { await (to ? API.subjects.open(m.id) : API.subjects.stop(m.id)); await loadSubjects(); }, to ? 'Đã mở lại môn học' : 'Đã ngừng hoạt động môn học');
    if (ok) { log('📚', to ? 'ok' : 'warn', `<b>${esc(S.user.fullName)}</b> ${to ? 'mở lại' : 'ngừng hoạt động'} môn <b>${esc(m.name)}</b>`); render(); }
  },
  'assign-save': async (_, el) => {
    const uid = +$('#as-user').value, cur = new Set(DB.assign[uid] || []), want = new Set($$('#as-list input:checked').map(i => +i.value));
    const add = [...want].filter(x => !cur.has(x)), del = [...cur].filter(x => !want.has(x));
    if (!add.length && !del.length) return toast('Chưa có thay đổi nào', 'warn');
    const ok = await run(el, async () => { for (const m of add) await API.assign.add({ nguoiDungId: uid, monHocId: m }); for (const m of del) await API.assign.del(uid, m); }, 'Đã lưu phân công');
    try { await loadAssign(); } catch (_) { }
    if (ok) log('🔗', 'pri', `<b>${esc(S.user.fullName)}</b> cập nhật phân công môn cho <b>${esc(uname(uid))}</b>`);
    render();
  },
  'q-del': id => confirmBox('Xóa câu hỏi này khỏi ngân hàng?', () => { DB.questions.splice(DB.questions.findIndex(q => q.id === +id), 1); toast('Đã xóa câu hỏi'); BIND.questions.draw(); }, 'Xóa'),
  'exam-send': id => { const e = find(id); e.status = 'pending'; e.reason = ''; e.sent = new Date().toLocaleDateString('vi-VN'); toast('Đã gửi duyệt'); render(); },
  'exam-copy': id => { const e = find(id); DB.exams.unshift({ ...e, id: nextId(), name: e.name + ' (bản sao)', status: 'draft', sent: '', reviewer: '' }); toast('Đã sao chép thành đề nháp'); render(); },
  'exam-view': id => examView(find(id)),
  'exam-approve': id => confirmBox('Duyệt đề này? Sau khi duyệt sẽ không sửa được nội dung.', () => { const e = find(id); e.status = 'approved'; e.reviewer = S.user.fullName; DB.weekReviews[6]++; $$('.overlay').forEach(closeModal); toast('Đã duyệt đề thi'); render(); }, 'Duyệt đề'),
  'exam-reject': id => rejectForm(find(id)),
  export: id => exportForm(find(id)),
  'exam-save': (_, el) => {
    const t = $('#e-title'); if (!t.value.trim()) return invalid(t.parentElement, 'Nhập tiêu đề đề thi');
    if (!S.create.total) return toast('Ma trận đang trống, hãy nhập số câu', 'warn');
    if (S.create.miss.length) return toast('Ngân hàng chưa đủ câu cho ma trận, không thể tạo đề', 'error');
    const send = el.dataset.send === '1';
    DB.exams.unshift({ id: nextId(), name: t.value.trim(), subjectId: +S.create.subject, by: S.dataId, q: S.create.total, min: +$('#e-min').value || 60, status: send ? 'pending' : 'draft', sent: send ? new Date().toLocaleDateString('vi-VN') : '', reason: '' });
    toast(send ? 'Đã tạo đề và gửi duyệt' : 'Đã lưu đề nháp'); go('myexams');
  }
};

/* ================= Vẽ giao diện ================= */
function notes() {
  const r = S.user.role, l = [];
  if (r === 'admin') DB.users.filter(u => !u.active).forEach(u => l.push(['🔒', 'bad', `Tài khoản ${u.username} đang bị khóa`, u.fullName]));
  if (r === 'teacher') { byStatus('rejected').forEach(e => l.push(['✕', 'bad', `Đề "${e.name}" bị từ chối`, e.reason])); byStatus('approved').slice(0, 1).forEach(e => l.push(['✓', 'ok', `Đề "${e.name}" đã được duyệt`, e.reviewer || ''])); }
  if (r === 'approver') { const n = byStatus('pending').length; if (n) l.push(['⏳', 'warn', `${n} đề đang chờ duyệt`, 'Cần xem xét']); }
  if (r === 'examiner') byStatus('approved').slice(0, 3).forEach(e => l.push(['✓', 'ok', `Đề "${e.name}" sẵn sàng xuất`, subj(e.subjectId).name]));
  return l;
}
function sideCard() {
  const r = S.user.role; let t, a, b, note;
  if (r === 'admin') { t = 'Tài khoản hoạt động'; a = DB.users.filter(u => u.active).length; b = DB.users.length; note = 'Mở khóa để cấp quyền lại'; }
  if (r === 'teacher') { t = 'Mục tiêu ngân hàng câu hỏi'; a = myQuestions().length; b = Math.max(100, Math.ceil(a / 50) * 50); note = `Còn ${b - a} câu để đạt mục tiêu`; }
  if (r === 'approver') { const ap = byStatus('approved').length, re = byStatus('rejected').length, pe = byStatus('pending').length; t = 'Tiến độ duyệt'; a = ap + re; b = ap + re + pe; note = `Còn ${pe} đề chờ duyệt`; }
  if (r === 'examiner') { t = 'Đề đã xuất'; a = new Set(DB.exports.map(e => e.exam)).size; b = Math.max(a, byStatus('approved').length); note = `${b - a} đề chưa xuất`; }
  return `<b>${t}</b><p>${a} / ${b}</p><div class="meter"><i style="--w:${b ? a / b * 100 : 0}%"></i></div><small>${note}</small>`;
}
function renderChrome() {
  const u = S.user, R = ROLES[u.role];
  document.documentElement.dataset.role = u.role;
  const badgeN = { pending: u.role === 'approver' ? byStatus('pending').length : 0, myexams: u.role === 'teacher' ? byStatus('rejected').length : 0 };
  $('#menu').innerHTML = R.menu.map((m, i) => `<a href="#" class="menu-item ${m[0] === S.page ? 'active' : ''}" data-go="${m[0]}" style="--i:${i}"><span>${m[1]}</span> ${m[2]}${badgeN[m[0]] ? `<em class="pill warn">${badgeN[m[0]]}</em>` : ''}</a>`).join('');
  $('#roleTag').textContent = R.name.toUpperCase(); $('#whoName').textContent = u.fullName; $('#whoRole').textContent = R.name;
  $('#avatar').textContent = $('#topAvatar').textContent = u.fullName.split(' ').pop()[0];
  $('#sideCard').innerHTML = sideCard();
  const n = notes();
  $('#bellMenu').innerHTML = `<div class="dd-head"><b>Thông báo</b><button class="link" id="readAll">Đánh dấu đã đọc</button></div>` + (n.length ? n.map(x => `<div class="dd-item ${S.readAll ? '' : 'unread'}"><span class="dd-ico ${x[1]}">${x[0]}</span><div><b>${esc(x[2])}</b><small>${esc(x[3])}</small></div></div>`).join('') : '<div class="dd-item"><small>Không có thông báo mới</small></div>');
  const dot = $('#bellDot'); dot.textContent = n.length; dot.classList.toggle('hide', !n.length || S.readAll);
  const T = TITLES[S.page] || TITLES.home; $('#pageTitle').textContent = S.page === 'home' ? R.name + ' · Tổng quan' : T[0]; $('#pageSub').textContent = T[1];
}
function render() {
  if (!S.user) return;
  if (!ROLES[S.user.role].menu.some(m => m[0] === S.page)) S.page = 'home';
  renderChrome();
  const view = $('#view'); view.innerHTML = `<div class="page">${VIEWS[S.page]()}</div>`;
  $$('.stagger,.list,.tiles', view).forEach(g => [...g.children].forEach((el, i) => el.style.setProperty('--i', i)));
  if (BIND[S.page]) BIND[S.page](view);
  $$('[data-n]', view).forEach(el => countUp(el, +el.dataset.n, +(el.dataset.pad || 0)));
  $('#globalSearch').value = ''; $('#sidebar').classList.remove('open'); window.scrollTo({ top: 0 });
}
function go(p) { S.page = p; render(); }

/* ================= Đăng nhập / đăng xuất ================= */
function showLogin(msg) {
  S.user = null; $('#app').hidden = true; $('#login').hidden = false; $('#l-pass').value = '';
  document.documentElement.removeAttribute('data-role');
  const err = $('#l-err'); if (msg) { err.textContent = msg; err.hidden = false; } else err.hidden = true;
}
/* u = đối tượng NguoiDungDTO do server trả về (id, tenDangNhap, hoTen, vaiTro...) */
async function enter(u) {
  const role = ROLE_MAP[u.vaiTro];
  if (!role) return showLogin('Vai trò "' + u.vaiTro + '" chưa được hỗ trợ trên giao diện.');
  S.user = { id: u.id, username: u.tenDangNhap, fullName: u.hoTen, email: u.email, role };
  S.page = 'home'; S.readAll = false; S.q.subject = ''; S.create.subject = ''; S.asUser = '';
  if (role === 'admin') {
    /* Quản trị viên: dữ liệu thật từ CSDL */
    try { await loadAdmin(); } catch (ex) { toast('Không tải được dữ liệu: ' + ex.message, 'error'); }
  } else {
    /* Các vai trò khác: số liệu trang vẫn là dữ liệu mẫu (data.js), gắn với tài khoản mẫu cùng vai trò.
       Bỏ khi các trang của vai trò đó đã lấy dữ liệu từ API. */
    useMock(); S.dataId = (DB.users.find(x => x.role === role) || {}).id;
  }
  $('#login').hidden = true; $('#app').hidden = false; render();
}
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const un = $('#l-user'), pw = $('#l-pass'), err = $('#l-err'), card = $('#loginForm'), btn = $('#l-btn');
  const fail = m => { err.textContent = m; err.hidden = false; card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); };
  btn.disabled = true; btn.textContent = 'Đang đăng nhập...';
  try {
    const res = await API.login(un.value.trim(), pw.value);   // server kiểm tra mật khẩu + trạng thái
    err.hidden = true; await enter(res.nguoiDung);
  } catch (ex) { fail(ex.message); }
  finally { btn.disabled = false; btn.textContent = 'Đăng nhập'; }
});
$('#logout').onclick = async () => { try { await API.logout(); } catch (_) { } showLogin(); };

/* ================= Sự kiện chung ================= */
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (a && ACTIONS[a.dataset.act]) { e.preventDefault(); return ACTIONS[a.dataset.act](a.dataset.id, a); }
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); return go(g.dataset.go); }
  if (e.target.id === 'readAll') { S.readAll = true; $('#bellDot').classList.add('hide'); $$('.dd-item').forEach(i => i.classList.remove('unread')); toast('Đã đánh dấu đã đọc'); }
  if (!e.target.closest('.dropdown')) $('.dropdown').classList.remove('open');
});
$('#bellBtn').addEventListener('click', () => $('.dropdown').classList.toggle('open'));
$('#menuToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
$('#globalSearch').addEventListener('input', e => {
  const q = e.target.value.trim().toLowerCase();
  $$('#view tbody tr, #view .item, #view .queue').forEach(el => { el.hidden = q && !el.textContent.toLowerCase().includes(q); });
});
document.addEventListener('keydown', e => {
  if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) && S.user) { e.preventDefault(); $('#globalSearch').focus(); }
  if (e.key === 'Escape') { closeTop(); $('.dropdown').classList.remove('open'); $('#sidebar').classList.remove('open'); }
});
function applyTheme(t) { document.documentElement.dataset.theme = t; $('#themeBtn').textContent = t === 'light' ? '🌙' : '☀️'; try { localStorage.setItem('theme', t); } catch (_) { } }
$('#themeBtn').addEventListener('click', () => applyTheme(document.documentElement.dataset.theme === 'light' ? 'space' : 'light'));
try { if (localStorage.getItem('theme') === 'light') applyTheme('light'); } catch (_) { }
/* Khi tải trang: nếu cookie còn hạn thì vào thẳng, nếu không thì hiện trang đăng nhập */
API.me().then(r => enter(r.nguoiDung)).catch(() => showLogin());
