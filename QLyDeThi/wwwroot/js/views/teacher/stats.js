/* views/teacher/stats.js - THỐNG KÊ của Giáo viên. Máy chủ chưa có API thống kê nên mọi số liệu tính ngay ở trình duyệt từ:
   GET /api/PhanCongMonHoc/cua-toi, GET /api/CauHoi, GET /api/Chuong, GET /api/Dethi, GET /api/MonHoc */
import { $, esc, ph, countUp } from '../../core/dom.js';
import { newestFirst } from '../../core/format.js';
import { STATUS, DIFFICULTY, QUESTION_TYPE } from '../../config/enums.js';
import { assignApi } from '../../api/assign.js';
import { chaptersApi } from '../../api/chapters.js';
import { questionsApi } from '../../api/questions.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { statsRow } from '../../components/stat-card.js';
import { panel, section, empty } from '../../components/panel.js';
import { stackedBars, legend, donut } from '../../components/charts.js';
import { table } from '../../components/table.js';

let D = null;
let subject = '';

export async function load() {
  const [mine, questions, chapters, exams, subjects] = await Promise.all([assignApi.mine(), questionsApi.list(), chaptersApi.list(), examsApi.list(), subjectsApi.list()]);
  D = { mine, questions, chapters, exams, nameOf: Object.fromEntries(subjects.map(s => [s.id, s.name])) };
}

export function render() {
  const { mine } = D;
  if (!mine.length) return `<div class="panel">${empty('Bạn chưa được phân công môn nào nên chưa có số liệu.')}</div>`;
  return section('Thống kê', 'Số liệu tính từ câu hỏi và đề thi của bạn', '')
    + `<div class="toolbar"><select id="s-sub"><option value="">Tất cả môn của tôi</option>${mine.map(m => `<option value="${m.monHocId}" ${String(m.monHocId) === subject ? 'selected' : ''}>${esc(m.tenMon)}</option>`).join('')}</select></div>
       <div id="s-body"></div>`;
}

export function bind(root) {
  const sel = $('#s-sub', root);
  if (!sel) return;
  const draw = () => { const el = $('#s-body', root); el.innerHTML = body(); el.querySelectorAll('[data-n]').forEach(n => countUp(n, +n.dataset.n)); };
  draw();
  sel.onchange = e => { subject = e.target.value; draw(); };
}

const months = n => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - (n - 1 - i)); return d; });

function body() {
  const { mine, chapters, nameOf } = D;
  const inSubject = x => !subject || x.monHocId === +subject;
  const questions = D.questions.filter(inSubject), exams = D.exams.filter(inSubject);
  const count = st => exams.filter(e => e.trangThai === st).length;
  const approved = count('Approved'), rejected = count('Rejected'), decided = approved + rejected;

  const stats = statsRow([
    { ico: ph('question'), c: 'blue', label: 'Câu hỏi', n: questions.length, note: `${questions.filter(q => q.loaiCauHoi === 'MultipleChoice').length} trắc nghiệm · ${questions.filter(q => q.loaiCauHoi === 'Essay').length} tự luận` },
    { ico: ph('note-pencil'), c: 'purple', label: 'Đề đã tạo', n: exams.length, note: `${count('Draft')} nháp · ${count('Pending')} chờ duyệt` },
    { ico: ph('check'), c: 'green', label: 'Đã duyệt', n: approved, note: decided ? `Tỉ lệ duyệt ${Math.round(approved / decided * 100)}%` : 'Chưa có đề được xử lý' },
    { ico: ph('x'), c: 'orange', label: 'Bị từ chối', n: rejected, note: 'Cần sửa và gửi lại' }
  ]);

  const diffSegs = Object.entries(DIFFICULTY).map(([k, d]) => ({ key: k, label: d.label, color: d.color }));
  const subs = mine.filter(m => !subject || m.monHocId === +subject);
  const bySubject = stackedBars(subs.map(m => ({ name: m.tenMon, values: Object.fromEntries(diffSegs.map(s => [s.key, questions.filter(q => q.monHocId === m.monHocId && q.doKho === +s.key).length])) })), diffSegs);

  const byType = questions.length ? donut(Object.entries(QUESTION_TYPE).map(([k, v], i) => ({ label: v, n: questions.filter(q => q.loaiCauHoi === k).length, color: ['#38bdf8', '#fbbf24'][i] })), 'câu hỏi') : empty('Chưa có câu hỏi');
  const byStatus = exams.length ? donut(Object.entries(STATUS).map(([k, s]) => ({ label: s.label, n: count(k), color: s.color })), 'đề thi') : empty('Chưa có đề thi');

  const stSegs = Object.entries(STATUS).map(([key, s]) => ({ key, label: s.label, color: s.color }));
  const mrows = months(6).map(d => ({
    name: `${d.getMonth() + 1}/${d.getFullYear()}`,
    values: Object.fromEntries(stSegs.map(s => [s.key, exams.filter(e => { const t = new Date(e.ngayTao); return t.getFullYear() === d.getFullYear() && t.getMonth() === d.getMonth() && e.trangThai === s.key; }).length]))
  }));

  const chRows = chapters.filter(c => subs.some(m => m.monHocId === c.monHocId)).sort((a, b) => a.monHocId - b.monHocId || a.thuTu - b.thuTu).map(c => {
    const qs = questions.filter(q => q.chuongId === c.id);
    const n = (fn) => qs.filter(fn).length;
    return [esc(nameOf[c.monHocId] || ''), esc(c.tenChuong), qs.length, n(q => q.doKho === 1), n(q => q.doKho === 2), n(q => q.doKho === 3), n(q => q.loaiCauHoi === 'MultipleChoice'), n(q => q.loaiCauHoi === 'Essay')];
  });

  return stats
    + `<div class="two-col wide-left">${panel('Câu hỏi theo môn', 'Chia theo độ khó', bySubject, legend(diffSegs))}${panel('Loại câu hỏi', 'Trắc nghiệm và tự luận', byType)}</div>`
    + `<div class="two-col">${panel('Đề thi theo trạng thái', `${exams.length} đề`, byStatus)}${panel('Đề tạo theo tháng', '6 tháng gần nhất', stackedBars(mrows, stSegs), legend(stSegs))}</div>`
    + section('Câu hỏi theo chương', 'Giúp thấy chương nào còn thiếu câu hỏi', '')
    + (chRows.length ? table(['Môn', 'Chương', 'Tổng', 'Dễ', 'Trung bình', 'Khó', 'Trắc nghiệm', 'Tự luận'], chRows) : `<div class="panel">${empty('Chưa có chương nào')}</div>`);
}
