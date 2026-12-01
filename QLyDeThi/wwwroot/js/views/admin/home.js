/* views/admin/home.js - TỔNG QUAN của Quản trị viên.
   API dùng: GET /api/NguoiDung, GET /api/MonHoc, GET /api/PhanCongMonHoc
   Mọi số liệu tính ở trình duyệt từ 3 danh sách này (máy chủ chưa có API thống kê). */
import { S } from '../../core/state.js';
import { esc, ph } from '../../core/dom.js';
import { listNames } from '../../core/format.js';
import { usersApi } from '../../api/users.js';
import { subjectsApi } from '../../api/subjects.js';
import { assignApi } from '../../api/assign.js';
import { hero } from '../../components/hero.js';
import { statsRow } from '../../components/stat-card.js';
import { panel, section, empty } from '../../components/panel.js';
import { donut } from '../../components/charts.js';
import { table } from '../../components/table.js';
import { meterCard } from '../../components/side-card.js';

let D = null;   // dữ liệu đã tính, do load() chuẩn bị cho render()

export async function load() {
  const [users, subjects, assign] = await Promise.all([usersApi.list(), subjectsApi.list(), assignApi.list()]);

  const roleOf = Object.fromEntries(users.map(u => [u.id, u.role]));
  const count = role => users.filter(u => u.role === role).length;

  const locked = users.filter(u => !u.active);
  const mustChange = users.filter(u => u.active && u.mustChangePassword);

  /* Giáo viên / trưởng bộ môn đang hoạt động mà chưa được phân công môn nào */
  const unassigned = users.filter(u => u.active && ['teacher', 'approver'].includes(u.role) && !(assign[u.id] || []).length);

  /* Số người phụ trách từng môn, tách theo vai trò */
  const staff = {};
  Object.entries(assign).forEach(([uid, ids]) => ids.forEach(sid => {
    const s = staff[sid] = staff[sid] || { teacher: 0, approver: 0 };
    if (roleOf[uid] in s) s[roleOf[uid]]++;
  }));
  const noStaff = subjects.filter(s => s.active && !staff[s.id]);

  /* Việc cần chú ý: dùng cho cả khung "Cần chú ý" và chuông thông báo */
  const attention = [];
  if (locked.length) attention.push({ ico: ph('lock'), c: 'bad', go: 'users', title: `${locked.length} tài khoản đang bị khóa`, sub: listNames(locked.map(u => u.fullName)) });
  if (unassigned.length) attention.push({ ico: ph('link-simple'), c: 'warn', go: 'assign', title: `${unassigned.length} người chưa được phân công môn`, sub: listNames(unassigned.map(u => u.fullName)) });
  if (noStaff.length) attention.push({ ico: ph('books'), c: 'warn', go: 'assign', title: `${noStaff.length} môn chưa có người phụ trách`, sub: listNames(noStaff.map(s => s.name)) });
  if (mustChange.length) attention.push({ ico: ph('key'), c: 'info', go: 'users', title: `${mustChange.length} tài khoản chưa đổi mật khẩu lần đầu`, sub: listNames(mustChange.map(u => u.fullName)) });

  D = { users, subjects, staff, locked, unassigned, attention, count, active: users.filter(u => u.active).length, activeSubjects: subjects.filter(s => s.active).length };

  S.badges = {};
  S.notifications = attention.map(a => ({ ico: a.ico, c: a.c, title: a.title, sub: a.sub }));
  S.sideCard = users.length ? meterCard('Tài khoản hoạt động', D.active, users.length, locked.length ? `${locked.length} tài khoản đang bị khóa` : 'Không có tài khoản nào bị khóa') : '';
}

export function render() {
  const { users, subjects, staff, locked, unassigned, attention, count } = D;

  const top = hero({
    chip: `${ph('shield-check')} Quản trị hệ thống`, mark: 'Quản trị', h1: ' tài khoản, môn học và phân công',
    sub: `Hiện có <b>${users.length}</b> tài khoản, trong đó <b>${locked.length}</b> đang bị khóa.`,
    actions: [{ label: 'Quản lý tài khoản', go: 'users' }, { label: `Phân công môn ${ph('arrow-right')}`, go: 'assign' }],
    stats: [[users.length, 'tài khoản'], [subjects.length, 'môn học'], [locked.length, 'bị khóa']],
    cap: ph('shield-check'), tags: ['Phân quyền', 'Môn học', 'Tài khoản'],
    sheetIcon: 'link-simple', sheet: ['Chờ phân công', `${unassigned.length} người chưa có môn`]
  });

  const stats = statsRow([
    { ico: ph('users'), c: 'purple', label: 'Tổng tài khoản', n: users.length, note: `${D.active} đang hoạt động` },
    { ico: ph('lock'), c: 'orange', label: 'Tài khoản bị khóa', n: locked.length, note: 'Không đăng nhập được', alert: locked.length ? 'Cần xem lại' : '' },
    { ico: ph('books'), c: 'blue', label: 'Môn học hoạt động', n: D.activeSubjects, note: `${subjects.length} môn tất cả` },
    { ico: ph('link-simple'), c: 'green', label: 'Chờ phân công', n: unassigned.length, note: 'Giáo viên, trưởng bộ môn chưa có môn', alert: unassigned.length ? 'Cần xử lý' : '' }
  ]);

  const roles = donut([
    { label: 'Quản trị viên', n: count('admin'), color: '#ffb938' },
    { label: 'Giáo viên', n: count('teacher'), color: '#67e8f9' },
    { label: 'Trưởng bộ môn', n: count('approver'), color: '#fb923c' },
    { label: 'Bộ khảo thí', n: count('examiner'), color: '#86efac' }
  ], 'tài khoản');

  const todo = attention.length
    ? `<div class="list">${attention.map(a => `<div class="item queue"><div class="queue-main"><b>${a.ico} ${esc(a.title)}</b><small>${esc(a.sub)}</small></div>
        <div class="queue-act"><button class="btn-ghost sm" data-go="${a.go}">Xử lý</button></div></div>`).join('')}</div>`
    : empty('Không có việc nào cần xử lý', 'check-circle');

  const rows = [...subjects].sort((a, b) => a.code.localeCompare(b.code)).map(s => {
    const st = staff[s.id] || { teacher: 0, approver: 0 };
    return [`<span class="code">${esc(s.code)}</span>`, esc(s.name), st.teacher, st.approver,
      `<span class="status ${s.active ? 'approved' : 'rejected'}">${s.active ? 'Hoạt động' : 'Ngừng hoạt động'}</span>`];
  });

  return top + stats
    + `<div class="two-col">${panel('Tài khoản theo vai trò', `${users.length} tài khoản`, users.length ? roles : empty('Chưa có tài khoản nào'))}
       ${panel('Cần chú ý', 'Những việc nên xử lý', todo)}</div>`
    + section('Môn học và người phụ trách', 'Số giáo viên và trưởng bộ môn được phân công cho từng môn', '<button class="primary-btn" data-go="subjects">Quản lý môn học</button>')
    + (rows.length ? table(['Mã môn', 'Tên môn', 'Giáo viên', 'Trưởng bộ môn', 'Trạng thái'], rows) : `<div class="panel">${empty('Chưa có môn học nào')}</div>`);
}
