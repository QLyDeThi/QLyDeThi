/* views/examiner/stats.js - THỐNG KÊ của Bộ khảo thí. Tính ở trình duyệt từ GET /api/Dethi và GET /api/MonHoc
   (máy chủ chưa có API thống kê). Không tính đề nháp. */
import { esc, ph } from '../../core/dom.js';
import { STATUS } from '../../config/enums.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { statsRow } from '../../components/stat-card.js';
import { panel, section, empty } from '../../components/panel.js';
import { stackedBars, legend, donut } from '../../components/charts.js';
import { table } from '../../components/table.js';

const SEGS = ['Approved', 'Pending', 'Rejected'].map(key => ({ key, label: STATUS[key].label, color: STATUS[key].color }));
let D = null;

export async function load() {
  const [all, subjects] = await Promise.all([examsApi.list(), subjectsApi.list()]);
  D = { exams: all.filter(e => e.trangThai !== 'Draft'), nameOf: Object.fromEntries(subjects.map(s => [s.id, s.name])) };
}

export function render() {
  const { exams, nameOf } = D;
  const head = section('Thống kê', 'Tổng hợp các đề đã gửi duyệt trong toàn hệ thống', '');
  if (!exams.length) return head + `<div class="panel">${empty('Chưa có đề nào được gửi duyệt')}</div>`;
  const by = st => exams.filter(e => e.trangThai === st);
  const ids = [...new Set(exams.map(e => e.monHocId))];
  const cnt = (id, st) => exams.filter(e => e.monHocId === id && e.trangThai === st).length;
  const rows = ids.map(id => ({ name: nameOf[id] || 'Môn #' + id, values: Object.fromEntries(SEGS.map(s => [s.key, cnt(id, s.key)])) }));
  const ms = Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (5 - i)); return d; });
  const inM = (iso, d) => { const t = new Date(iso); return t.getFullYear() === d.getFullYear() && t.getMonth() === d.getMonth(); };
  const mrows = ms.map(d => ({ name: `${d.getMonth() + 1}/${d.getFullYear()}`, values: { Approved: by('Approved').filter(e => e.ngayDuyet && inM(e.ngayDuyet, d)).length } }));
  const aSegs = [SEGS[0]];

  return head + statsRow([
    { ico: ph('check-circle'), c: 'green', label: 'Sẵn sàng xuất', n: by('Approved').length, note: 'Đề đã duyệt' },
    { ico: ph('books'), c: 'orange', label: 'Môn có đề đã duyệt', n: new Set(by('Approved').map(e => e.monHocId)).size, note: `trên ${ids.length} môn có đề` },
    { ico: ph('hourglass-medium'), c: 'blue', label: 'Đang chờ duyệt', n: by('Pending').length, note: 'Chưa xuất được' },
    { ico: ph('x'), c: 'purple', label: 'Bị từ chối', n: by('Rejected').length, note: 'Giáo viên đang sửa' }
  ])
    + `<div class="two-col wide-left">${panel('Đề theo môn', 'Chia theo trạng thái', stackedBars(rows, SEGS), legend(SEGS))}
       ${panel('Đề theo trạng thái', `${exams.length} đề`, donut(SEGS.map(s => ({ label: s.label, n: by(s.key).length, color: s.color })), 'đề thi'))}</div>`
    + panel('Đề được duyệt theo tháng', '6 tháng gần nhất', stackedBars(mrows, aSegs), legend(aSegs))
    + section('Chi tiết theo môn', '', '')
    + table(['Môn', 'Đã duyệt (sẵn sàng xuất)', 'Chờ duyệt', 'Từ chối'], ids.map(id => [esc(nameOf[id] || 'Môn #' + id), cnt(id, 'Approved'), cnt(id, 'Pending'), cnt(id, 'Rejected')]));
}
