/* layout/topbar.js - thanh trên cùng: tiêu đề, tìm kiếm toàn cục, đổi giao diện, chuông thông báo, menu tài khoản */
import { $, $$, esc, ph } from '../core/dom.js';
import { S } from '../core/state.js';
import { ROLES, TITLES } from '../config/roles.js';
import { toggleTheme, PRESETS, applyPreset, currentPreset } from '../core/theme.js?v=6';
import { toast } from '../core/toast.js';
import { logout } from '../core/session.js';
import { go } from '../core/router.js';
import { usersApi } from '../api/users.js';
import { subjectsApi } from '../api/subjects.js';
import { examsApi } from '../api/exams.js';
import { questionsApi } from '../api/questions.js';

const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();

let searchCache = { uid: null, at: 0, items: null, loading: null };

async function loadSearchData() {
  if (!S.user) return [];
  const now = Date.now();
  if (searchCache.uid === S.user.id && searchCache.items && now - searchCache.at < 20000) return searchCache.items;
  if (searchCache.uid === S.user.id && searchCache.loading) return searchCache.loading;

  const uid = S.user.id, role = S.user.role;
  const safe = p => p.catch(() => []);

  searchCache.uid = uid;
  searchCache.loading = (async () => {
    const out = [];
    if (role === 'admin') {
      const [users, subjects] = await Promise.all([safe(usersApi.list()), safe(subjectsApi.list())]);
      users.forEach(u => out.push({ group: 'Tài khoản', ico: 'user-check', page: 'users', q: u.username, title: `${u.fullName} (${u.username})`, sub: `${ROLES[u.role]?.name || u.role} · ${u.email || u.code}` }));
      subjects.forEach(s => out.push({ group: 'Môn học', ico: 'books', page: 'subjects', q: s.code, title: `${s.name} (${s.code})`, sub: s.active ? 'Đang hoạt động' : 'Ngừng hoạt động' }));
    } else if (role === 'teacher') {
      const [exams, questions] = await Promise.all([safe(examsApi.list()), safe(questionsApi.list())]);
      exams.forEach(e => out.push({ group: 'Đề thi', ico: 'note-pencil', page: 'myexams', q: e.tieuDe, title: e.tieuDe, sub: `Đề #${e.id} · ${e.thoiGianLam} phút` }));
      questions.forEach(q => out.push({ group: 'Câu hỏi', ico: 'question', page: 'questions', q: q.noiDung.slice(0, 40), title: q.noiDung, sub: `${q.tenMon} · ${q.tenChuong}` }));
    } else if (role === 'approver') {
      const exams = await safe(examsApi.list());
      exams.filter(e => e.trangThai !== 'Draft').forEach(e => out.push({
        group: 'Đề thi', ico: 'clipboard-text',
        page: e.trangThai === 'Pending' ? 'pending' : 'history',
        q: e.tieuDe, title: e.tieuDe, sub: `Đề #${e.id} · ${e.trangThai === 'Pending' ? 'Chờ duyệt' : 'Đã xử lý'}`
      }));
    } else if (role === 'examiner') {
      const exams = await safe(examsApi.list());
      exams.filter(e => e.trangThai === 'Approved').forEach(e => out.push({
        group: 'Đề đã duyệt', ico: 'file-text', page: 'approved', q: e.tieuDe, title: e.tieuDe, sub: `Đề #${e.id} · Sẵn sàng xuất`
      }));
    }
    if (S.user && S.user.id === uid) { searchCache.items = out; searchCache.at = Date.now(); }
    searchCache.loading = null;
    return out;
  })();
  return searchCache.loading;
}

function filterCurrentPage(raw) {
  const nq = norm(raw.trim());
  $$('#view tbody tr, #view .item, #view .queue, #view .subject-card, #view .tl-item').forEach(el => {
    el.hidden = !!nq && !norm(el.textContent).includes(nq);
  });
}

function renderSearchMenu(raw) {
  const wrap = $('#searchWrap'), menu = $('#searchMenu');
  const nq = norm(raw.trim());
  if (!nq || !S.user) { wrap.classList.remove('open'); menu.innerHTML = ''; return; }

  const role = S.user.role;
  const pages = ROLES[role].menu
    .filter(([k, , label]) => {
      const sub = (TITLES[k] && TITLES[k][1]) || '';
      return norm(label + ' ' + sub).includes(nq);
    })
    .map(([k, ico, label]) => ({ group: 'Chức năng', icoHtml: ico, page: k, q: '', title: label, sub: (TITLES[k] && TITLES[k][1]) || '' }));

  const data = (searchCache.uid === S.user.id && searchCache.items ? searchCache.items : [])
    .filter(x => norm(x.title + ' ' + x.sub).includes(nq))
    .slice(0, 6);

  const hits = [...pages.slice(0, 4), ...data];
  if (!hits.length) {
    menu.innerHTML = '<div class="dd-item"><small>Không tìm thấy kết quả phù hợp</small></div>';
  } else {
    let lastGroup = '';
    menu.innerHTML = hits.map(h => {
      const head = h.group !== lastGroup ? `<div class="search-sec">${esc(h.group)}</div>` : '';
      lastGroup = h.group;
      const ico = h.icoHtml || ph(h.ico);
      const short = h.title.length > 52 ? h.title.slice(0, 52) + '…' : h.title;
      return `${head}<button type="button" class="dd-item dd-btn search-hit" data-page="${esc(h.page)}" data-q="${esc(h.q)}">${ico}<div><b>${esc(short)}</b><small>${esc(h.sub)}</small></div></button>`;
    }).join('');
  }
  wrap.classList.add('open');
}

/* Vẽ phần phụ thuộc người dùng / màn hình hiện tại */
export function renderTopbar() {
  const R = ROLES[S.user.role];
  const T = TITLES[S.page] || TITLES.home;
  $('#pageTitle').textContent = S.page === 'home' ? R.name + ' · Tổng quan' : T[0];
  $('#pageSub').textContent = T[1];

  const n = S.notifications;
  $('#bellMenu').innerHTML =
    `<div class="dd-head"><b>Thông báo</b><button class="link" id="readAll">Đánh dấu đã đọc</button></div>` +
    (n.length
      ? n.map((x, i) => `<div class="dd-item ${S.readAll ? '' : 'unread'}" style="--i:${i}"><span class="dd-ico ${x.c}">${x.ico}</span>
          <div><b>${esc(x.title)}</b><small>${esc(x.sub)}</small></div></div>`).join('')
      : '<div class="dd-item"><small>Không có thông báo mới</small></div>');
  const dot = $('#bellDot');
  dot.textContent = n.length;
  dot.classList.toggle('hide', !n.length || S.readAll);

  const curP = currentPreset();
  $('#userMenu').dataset.uid === String(S.user.id) || (
    $('#userMenu').dataset.uid = String(S.user.id),
    $('#userMenu').innerHTML = `
      <div class="user-dd-head">
        <strong>${esc(S.user.fullName)}</strong>
        <small>${esc(R.name)} · @${esc(S.user.username)}</small>
      </div>
      <div class="preset-box">
        <small>Màu giao diện</small>
        <div class="preset-row">
          ${PRESETS.map(p => `<button type="button" class="preset-dot ${curP === p.id ? 'on' : ''}" data-preset="${p.id}" style="background:${p.color}" title="${esc(p.name)}" aria-label="${esc(p.name)}"></button>`).join('')}
          <button type="button" class="preset-dot auto ${curP === 'auto' ? 'on' : ''}" data-preset="auto" title="Tự động theo vai trò">Auto</button>
        </div>
      </div>
      <button type="button" class="dd-item dd-btn" data-go="home">${ph('squares-four')} <span>Tổng quan</span></button>
      <button type="button" class="dd-item dd-btn danger" id="topLogout">${ph('sign-out')} <span>Đăng xuất</span></button>`
  );
}

/* Gắn sự kiện một lần khi khởi động */
export function bindTopbar() {
  const closeDrops = except => $$('.dropdown.open').forEach(d => { if (d !== except) d.classList.remove('open'); });

  $('#themeBtn').addEventListener('click', toggleTheme);
  $('#bellBtn').addEventListener('click', e => {
    const dd = e.currentTarget.closest('.dropdown');
    closeDrops(dd);
    dd.classList.toggle('open');
  });
  $('#topAvatar').addEventListener('click', e => {
    const dd = e.currentTarget.closest('.dropdown');
    closeDrops(dd);
    dd.classList.toggle('open');
  });
  try {
    if (localStorage.getItem('sidebarCollapsed') === '1') $('#app').classList.add('sidebar-collapsed');
  } catch (_) { }

  $('#menuToggle').addEventListener('click', e => {
    e.stopPropagation();
    if (window.matchMedia('(max-width: 800px)').matches) {
      $('#sidebar').classList.toggle('open');
    } else {
      const collapsed = $('#app').classList.toggle('sidebar-collapsed');
      $('#menuToggle').title = collapsed ? 'Mở menu' : 'Thu gọn menu';
      try { localStorage.setItem('sidebarCollapsed', collapsed ? '1' : '0'); } catch (_) { }
    }
  });

  document.addEventListener('click', e => {
    const pBtn = e.target.closest('.preset-dot[data-preset]');
    if (pBtn) {
      applyPreset(pBtn.dataset.preset);
      const found = PRESETS.find(x => x.id === pBtn.dataset.preset);
      toast(found ? `Đã chọn màu ${found.name}` : 'Đã bật màu tự động theo vai trò', 'info');
      return;
    }
    if (e.target.closest('#topLogout')) {
      closeDrops();
      return logout();
    }
    if (e.target.closest('.dropdown [data-go]')) closeDrops();
    if (e.target.id === 'readAll') {
      S.readAll = true;
      $('#bellDot').classList.add('hide');
      $$('.dd-item').forEach(i => i.classList.remove('unread'));
      toast('Đã đánh dấu đã đọc');
    }
    const hit = e.target.closest('.search-hit');
    if (hit) {
      S.pendingSearch = hit.dataset.q || '';
      $('#searchWrap').classList.remove('open');
      return go(hit.dataset.page);
    }
    if (!e.target.closest('.dropdown')) closeDrops();
    if (!e.target.closest('#searchWrap')) $('#searchWrap').classList.remove('open');
    if (!e.target.closest('#sidebar') && !e.target.closest('#menuToggle')) $('#sidebar').classList.remove('open');
  });

  const search = $('#globalSearch');
  search.addEventListener('focus', () => {
    loadSearchData().then(() => { if (search.value.trim()) renderSearchMenu(search.value); });
  });
  search.addEventListener('input', async e => {
    const val = e.target.value;
    filterCurrentPage(val);
    renderSearchMenu(val);
    if (val.trim()) {
      await loadSearchData();
      if (search.value === val) renderSearchMenu(val);
    }
  });
  search.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      const first = $('#searchMenu .search-hit');
      if (first) { e.preventDefault(); first.click(); }
    }
  });
}
