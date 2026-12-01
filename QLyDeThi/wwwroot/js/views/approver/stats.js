/* views/approver/stats.js - THỐNG KÊ của Trưởng bộ môn. Máy chủ chưa có API thống kê nên mọi số liệu tính ở trình duyệt từ:
   GET /api/PhanCongMonHoc/cua-toi, GET /api/Dethi, GET /api/MonHoc (đề không tính bản nháp vì đó là việc riêng của giáo viên) */
import { $, esc, ph, countUp } from '../../core/dom.js';
import { STATUS } from '../../config/enums.js';
import { assignApi } from '../../api/assign.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { statsRow } from '../../components/stat-card.js';
import { panel, section, empty } from '../../components/panel.js';
import { stackedBars, legend, donut } from '../../components/charts.js';
import { table } from '../../components/table.js';

const SEGS = ['Pending', 'Approved', 'Rejected'].map(key => ({ key, label: STATUS[key].label, color: STATUS[key].color }));
let D = null, subject = '';

export async function load() {
  const [mine, all, subjects] = await Promise.all([assignApi.mine(), examsApi.list(), subjectsApi.list()]);
  D = { mine, exams: all.filter(e => e.trangThai !== 'Draft'), nameOf: Object.fromEntries(subjects.map(s => [s.id, s.name])) };
}

export function render() {
  return section('Thống kê', 'Số liệu tính từ các đề thuộc môn bạn phụ trách', '')
    + `<div class="toolbar"><select id="s-sub"><option value="">Tất cả môn của tôi</option>${D.mine.map(m => `<option value="${m.monHocId}" ${String(m.monHocId) === subject ? 'selected' : ''}>${esc(m.tenMon)}</option>`).join('')}</select></div>
       <div id="s-body"></div>`;
}

export function bind(root) {
  const draw = () => { const el = $('#s-body', root); el.innerHTML = body(); el.querySelectorAll('[data-n]').forEach(n => countUp(n, +n.dataset.n)); };
  draw();
  $('#s-sub', root).onchange = e => { subject = e.target.value; draw(); };
}

const months = n => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (n - 1 - i)); return d; });
const sameMonth = (iso, d) => { const t = new Date(iso); return t.getFullYear() === d.getFullYear() && t.getMonth() === d.getMonth(); };

function body() {
  const { mine, nameOf } = D;
  const exams = D.exams.filter(e => !subject || e.monHocId === +subject);
  if (!exams.length) return `<div class="panel">${empty('Chưa có đề nào được gửi duyệt')}</div>`;
  const by = st => exams.filter(e => e.trangThai === st);
  const approved = by('Approved'), rejected = by('Rejected'), decided = approved.length + rejected.length;
  const days = decided ? exams.filter(e => e.ngayDuyet).map(e => (new Date(e.ngayDuyet) - new Date(e.ngayTao)) / 864e5) : [];
  const avg = days.length ? days.reduce((a, b) => a + b, 0) / days.length : null;

  const stats = statsRow([
    { ico: ph('hourglass-medium'), c: 'orange', label: 'Chờ duyệt', n: by('Pending').length, note: 'Cần xử lý' },
    { ico: ph('check'), c: 'green', label: 'Đã duyệt', n: approved.length, note: decided ? `Tỉ lệ duyệt ${Math.round(approved.length / decided * 100)}%` : 'Chưa xử lý đề nào' },
    { ico: ph('x'), c: 'purple', label: 'Từ chối', n: rejected.length, note: 'Đã trả lại giáo viên' },
    { ico: ph('clock'), c: 'blue', label: 'Thời gian xử lý TB', n: avg === null ? 0 : Math.round(avg * 10) / 10, note: 'ngày, từ lúc tạo đến lúc duyệt' }
  ]);

  const ids = [...new Set([...mine.map(m => m.monHocId), ...exams.map(e => e.monHocId)])].filter(id => !subject || id === +subject);
  const rows = ids.map(id => ({ name: nameOf[id] || 'Môn #' + id, values: Object.fromEntries(SEGS.map(s => [s.key, exams.filter(e => e.monHocId === id && e.trangThai === s.key).length])) }));

  const mrows = months(6).map(d => ({ name: `${d.getMonth() + 1}/${d.getFullYear()}`, values: {
    Approved: exams.filter(e => e.trangThai === 'Approved' && e.ngayDuyet && sameMonth(e.ngayDuyet, d)).length,
    Rejected: exams.filter(e => e.trangThai === 'Rejected' && e.ngayDuyet && sameMonth(e.ngayDuyet, d)).length } }));
  const dSegs = SEGS.filter(s => s.key !== 'Pending');

  const tRows = ids.map(id => {
    const a = exams.filter(e => e.monHocId === id && e.trangThai === 'Approved').length, r = exams.filter(e => e.monHocId === id && e.trangThai === 'Rejected').length;
    return [esc(nameOf[id] || 'Môn #' + id), exams.filter(e => e.monHocId === id && e.trangThai === 'Pending').length, a, r, a + r ? Math.round(a / (a + r) * 100) + '%' : '-'];
  });

  return stats
    + `<div class="two-col wide-left">${panel('Đề theo môn', 'Chia theo trạng thái', stackedBars(rows, SEGS), legend(SEGS))}
       ${panel('Đề theo trạng thái', `${exams.length} đề`, donut(SEGS.map(s => ({ label: s.label, n: by(s.key).length, color: s.color })), 'đề thi'))}</div>`
    + panel('Đề đã xử lý theo tháng', '6 tháng gần nhất', stackedBars(mrows, dSegs), legend(dSegs))
    + section('Chi tiết theo môn', 'Tỉ lệ duyệt = đề duyệt / đề đã xử lý', '')
    + table(['Môn', 'Chờ duyệt', 'Đã duyệt', 'Từ chối', 'Tỉ lệ duyệt'], tRows);
}
