/* components/exam-items.js - các dòng đề thi dùng ở nhiều màn hình (hàng chờ duyệt, đề sẵn sàng xuất...).
   Nhận dữ liệu DethiDTO và hàm subjectName(monHocId) để lấy tên môn. */
import { esc, ph } from '../core/dom.js';
import { fmtDate, fmtNum } from '../core/format.js';

const meta = (e, subjectName) => `${esc(subjectName(e.monHocId))} · ${e.thoiGianLam} phút · ${fmtNum(e.tongDiem)} điểm`;

/* Đề đang chờ trưởng bộ môn xem xét */
export const queueItem = (e, subjectName) => `<div class="item queue">
  <div class="queue-main"><b>${esc(e.tieuDe)}</b><small>${meta(e, subjectName)} · tạo ${fmtDate(e.ngayTao)}</small></div>
  <div class="queue-act"><button class="btn-orange sm" data-go="pending">Xem xét</button></div></div>`;

/* Đề đã duyệt, sẵn sàng xuất file */
export const readyCard = (e, subjectName) => `<div class="item ready"><div class="ready-ico">${ph('file-text')}</div>
  <div class="ready-main"><b>${esc(e.tieuDe)}</b><small>${meta(e, subjectName)}</small><small>Duyệt ngày ${fmtDate(e.ngayDuyet)}</small></div>
  <button class="btn-orange sm" data-go="approved">${ph('download-simple')} Xuất đề</button></div>`;

/* Đề bị từ chối, kèm lý do, trong khung cảnh báo của giáo viên */
export const rejectedItem = e => `<div class="item reject"><div><b>${esc(e.tieuDe)}</b><small>Lý do: ${esc(e.lyDoTuChoi || 'Không ghi lý do')}</small></div>
  <button class="btn-orange sm" data-go="myexams">Sửa đề</button></div>`;
