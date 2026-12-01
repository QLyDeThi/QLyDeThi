/* views/teacher/home.js - TỔNG QUAN của Giáo viên.
   API dùng: GET /api/PhanCongMonHoc/cua-toi (môn của tôi), GET /api/CauHoi, GET /api/Dethi, GET /api/MonHoc (lấy tên môn của đề)
   Câu hỏi trả về là câu hỏi thuộc các môn được phân công (kể cả do giáo viên khác tạo); đề thi là đề do chính mình tạo. */
import { S } from '../../core/state.js';
import { esc, ph } from '../../core/dom.js';
import { fmtDate, fmtNum, newestFirst } from '../../core/format.js';
import { STATUS, DIFFICULTY, CREATE_MODE } from '../../config/enums.js';
import { assignApi } from '../../api/assign.js';
import { questionsApi } from '../../api/questions.js';
import { examsApi } from '../../api/exams.js';
import { subjectsApi } from '../../api/subjects.js';
import { hero } from '../../components/hero.js';
import { statsRow } from '../../components/stat-card.js';
import { panel, section, empty } from '../../components/panel.js';
import { stackedBars, legend, donut } from '../../components/charts.js';
import { table } from '../../components/table.js';
import { statusBadge } from '../../components/badge.js';
import { rejectedItem } from '../../components/exam-items.js';
import { meterCard } from '../../components/side-card.js';
import { subjectList } from '../../components/subject-list.js';

let D = null;

export async function load() {
  const [mine, questions, exams, subjects] = await Promise.all([assignApi.mine(), questionsApi.list(), examsApi.list(), subjectsApi.list()]);

  const nameOf = Object.fromEntries(subjects.map(s => [s.id, s.name]));
  const subjectName = id => nameOf[id] || 'Môn #' + id;
  const inStatus = st => exams.filter(e => e.trangThai === st);
  const rejected = newestFirst(inStatus('Rejected'), 'ngayTao');
  const approved = newestFirst(inStatus('Approved'), 'ngayDuyet');

  D = { mine, questions, exams, subjectName, inStatus, rejected, recent: newestFirst(exams, 'ngayTao').slice(0, 5) };

  S.badges = { myexams: rejected.length };
  S.notifications = [
    ...rejected.map(e => ({ ico: ph('x'), c: 'bad', title: `Đề "${e.tieuDe}" bị từ chối`, sub: e.lyDoTuChoi || 'Không ghi lý do' })),
    ...approved.slice(0, 2).map(e => ({ ico: ph('check'), c: 'ok', title: `Đề "${e.tieuDe}" đã được duyệt`, sub: subjectName(e.monHocId) }))
  ];
  S.sideCard = exams.length ? meterCard('Đề đã được duyệt', approved.length, exams.length, `${inStatus('Pending').length} đề đang chờ duyệt`) : '';
}

export function render() {
  const { mine, questions, exams, subjectName, inStatus, rejected, recent } = D;
  const multiple = questions.filter(q => q.loaiCauHoi === 'MultipleChoice').length;
  const latest = recent[0];

  const top = hero({
    chip: `${ph('pencil-simple')} Giáo viên`, mark: 'Soạn đề', h1: ' từ ngân hàng câu hỏi của bạn',
    sub: `Bạn phụ trách <b>${mine.length}</b> môn, có <b>${exams.length}</b> đề và <b>${rejected.length}</b> đề cần chỉnh sửa.`,
    actions: [{ label: `Tạo đề thi ${ph('arrow-right')}`, go: 'create' }, { label: 'Ngân hàng câu hỏi', go: 'questions' }],
    stats: [[questions.length, 'câu hỏi'], [exams.length, 'đề đã tạo'], [rejected.length, 'cần sửa']],
    cap: ph('pencil-simple'), tags: ['Ngân hàng câu hỏi', 'Ma trận đề', 'Gửi duyệt'],
    sheetIcon: 'note-pencil', sheet: latest ? [latest.tieuDe, `${(STATUS[latest.trangThai] || { label: latest.trangThai }).label} · ${subjectName(latest.monHocId)}`] : ['Chưa có đề thi', 'Tạo đề đầu tiên của bạn']
  });

  const stats = statsRow([
    { ico: ph('question'), c: 'blue', label: 'Câu hỏi trong môn của tôi', n: questions.length, note: `${multiple} trắc nghiệm · ${questions.length - multiple} tự luận` },
    { ico: ph('file-text'), c: 'purple', label: 'Đề nháp', n: inStatus('Draft').length, note: 'Chưa gửi duyệt' },
    { ico: ph('hourglass-medium'), c: 'orange', label: 'Chờ duyệt', n: inStatus('Pending').length, note: 'Đang chờ trưởng bộ môn' },
    { ico: ph('x'), c: 'green', label: 'Bị từ chối', n: rejected.length, note: 'Cần sửa và gửi lại', alert: rejected.length ? 'Sửa ngay' : '' }
  ]);

  const alert = rejected.length
    ? `<div class="alert-panel"><h3>${ph('warning')} Đề bị từ chối cần chỉnh sửa</h3>${rejected.map(rejectedItem).join('')}</div>` : '';

  /* Câu hỏi theo môn và độ khó, theo đúng các môn được phân công (môn chưa có câu hỏi vẫn hiện số 0) */
  const diffSegs = Object.entries(DIFFICULTY).map(([key, d]) => ({ key, label: d.label, color: d.color }));
  const bars = mine.map(m => ({
    name: m.tenMon,
    values: Object.fromEntries(diffSegs.map(s => [s.key, questions.filter(q => q.monHocId === m.monHocId && q.doKho === +s.key).length]))
  }));
  const byDifficulty = mine.length
    ? stackedBars(bars, diffSegs) : empty('Bạn chưa được phân công môn nào. Hãy liên hệ quản trị viên.');

  const byStatus = exams.length
    ? donut(Object.entries(STATUS).map(([k, s]) => ({ label: s.label, n: inStatus(k).length, color: s.color })), 'đề thi')
    : empty('Bạn chưa tạo đề thi nào');

  const rows = recent.map(e => [`<span class="code">#${e.id}</span>`, esc(e.tieuDe), esc(subjectName(e.monHocId)), CREATE_MODE[e.cachTao] || esc(e.cachTao),
    `${e.thoiGianLam} phút · ${fmtNum(e.tongDiem)} điểm`, statusBadge(e.trangThai), fmtDate(e.ngayTao)]);

  const mySubjects = panel('Môn tôi phụ trách', `${mine.length} môn được phân công`,
    subjectList(mine, id => [[questions.filter(q => q.monHocId === id).length, 'câu hỏi'], [exams.filter(e => e.monHocId === id).length, 'đề']]),
    '<button class="link" data-go="chapters">Quản lý chương</button>');

  return top + stats + mySubjects + alert
    + `<div class="two-col wide-left">${panel('Câu hỏi theo môn', 'Chia theo độ khó', byDifficulty, legend(diffSegs))}
       ${panel('Đề thi theo trạng thái', `${exams.length} đề`, byStatus)}</div>`
    + section('Đề gần đây', 'Các đề bạn tạo gần nhất', '<button class="primary-btn" data-go="create">+ Tạo đề thi</button>')
    + (rows.length ? table(['Mã', 'Tiêu đề', 'Môn học', 'Cách tạo', 'Thời gian · Điểm', 'Trạng thái', 'Ngày tạo'], rows) : `<div class="panel">${empty('Chưa có đề thi nào')}</div>`);
}
