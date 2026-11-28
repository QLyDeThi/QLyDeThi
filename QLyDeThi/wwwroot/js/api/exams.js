/* api/exams.js - đề thi (/api/Dethi).
   GET trả mảng DethiDTO theo quyền:
     GiaoVien    -> đề do mình tạo
     TruongBoMon -> đề thuộc các môn mình phụ trách (cả đề nháp)
     BoKhaoThi   -> tất cả
   Trường: id, monHocId, tieuDe, thoiGianLam (phút), tongDiem, cachTao ("Manual" | "Random"),
           nguoiTaoId, ngayTao, trangThai ("Draft" | "Pending" | "Approved" | "Rejected"),
           nguoiDuyetId, ngayDuyet, lyDoTuChoi
   DethiDTO không có tên môn / tên người tạo: tên môn lấy từ subjectsApi.list() */
import { req } from './http.js';

export const examsApi = {
  list: () => req('GET', '/api/Dethi')
};
