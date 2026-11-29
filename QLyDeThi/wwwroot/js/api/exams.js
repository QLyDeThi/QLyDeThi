/* api/exams.js - đề thi (/api/Dethi) và ma trận đề (/api/MaTranDe).
   GET /api/Dethi trả mảng DethiDTO theo quyền:
     GiaoVien -> đề do mình tạo | TruongBoMon -> đề thuộc môn mình phụ trách (cả nháp) | BoKhaoThi -> tất cả
   Trường: id, monHocId, tieuDe, thoiGianLam (phút), tongDiem, cachTao ("Manual" | "Random"),
           nguoiTaoId, ngayTao, trangThai ("Draft" | "Pending" | "Approved" | "Rejected"),
           nguoiDuyetId, ngayDuyet, lyDoTuChoi
   Quy tắc máy chủ cần nhớ:
   - Tạo đề thủ công (POST /api/Dethi/thu-cong): gửi cả danh sách câu hỏi, tổng điểm các câu phải = tổng điểm đề.
   - Tạo đề ngẫu nhiên: tạo đề (Draft) -> thêm các dòng ma trận (tổng điểm không vượt quá tổng điểm đề)
     -> sinh-tu-dong (tổng điểm ma trận phải BẰNG tổng điểm đề, đủ câu hỏi cho từng dòng).
   - Máy chủ KHÔNG trả id của đề vừa tạo, nên createRandom() nạp lại danh sách để tìm.
   - Sửa ma trận chỉ khi đề đang Draft. Sửa thông tin / danh sách câu chỉ khi Draft hoặc Rejected, và người tạo.
   - Xem câu hỏi trong đề: GET /api/Dethi/{id}/cau-hoi -> do DeThiCauHoiController.cs cung cấp. */
import { req } from './http.js';

const NEED_CTRL = 'Máy chủ chưa có API xem câu hỏi trong đề. Hãy thêm file DeThiCauHoiController.cs vào dự án rồi chạy lại.';

export const examsApi = {
  list: () => req('GET', '/api/Dethi'),

  /* Câu hỏi (kèm đáp án) trong một đề: [{ cauHoiId, thuTu, diem, chuongId, tenChuong, loaiCauHoi, doKho, noiDung, dapAnMau, dapAn: [...] }] */
  async questionsOf(id) {
    try { return await req('GET', '/api/Dethi/' + id + '/cau-hoi'); }
    catch (ex) { if (ex.status === 404 && /404\)/.test(ex.message)) ex.message = NEED_CTRL; throw ex; }
  },

  matrix: id => req('GET', '/api/MaTranDe/de-thi/' + id),

  /* body: { monHocId, tieuDe, thoiGianLam, tongDiem, danhSachCauHoi: [{ cauHoiId, thuTu, diem }] } */
  createManual: body => req('POST', '/api/Dethi/thu-cong', body),

  update: (id, body) => req('PUT', '/api/Dethi/' + id, body),
  setQuestions: (id, list) => req('PUT', '/api/Dethi/' + id + '/cau-hoi', { danhSachCauHoi: list }),
  del: id => req('DELETE', '/api/Dethi/' + id),
  generate: id => req('POST', '/api/Dethi/' + id + '/sinh-tu-dong'),
  submit: id => req('POST', '/api/Dethi/' + id + '/gui-duyet'),

  /* Trưởng bộ môn: đề đang chờ duyệt thuộc các môn mình phụ trách, duyệt, từ chối.
     Từ chối: máy chủ nhận lý do là CHUỖI JSON trần (không phải object), tối đa 500 ký tự. Chỉ xử lý được đề đang Pending. */
  pending: () => req('GET', '/api/Dethi/cho-duyet'),
  /* Lịch sử xuất file: GET /api/LichSuXuat (LichSuXuatController.cs, chỉ Bộ khảo thí) */
  exportHistory: () => req('GET', '/api/LichSuXuat').catch(e => {
    if (e.status === 404) e.message = 'Máy chủ chưa có API lịch sử xuất. Hãy thêm LichSuXuatController.cs, Lichsuxuat.cs và chạy lichsuxuat.sql (xem hướng dẫn).';
    throw e;
  }),
  /* Xuất file + ghi lịch sử (LichSuXuatController.cs, chỉ Bộ khảo thí). kind: 'word' | 'dap-an-word' | 'pdf' | 'dap-an-pdf'.
     Máy chủ trả file nhị phân nên không dùng req(); lỗi trả JSON { thongBao } hoặc chuỗi. */
  exportFile: async (id, kind) => {
    let res;
    try { res = await fetch('/api/Dethi/' + id + '/xuat/' + kind, { credentials: 'same-origin' }); }
    catch (_) { const e = new Error('Không kết nối được máy chủ.'); e.status = 0; throw e; }
    if (!res.ok) {
      const raw = await res.text(); let m = '';
      try { const d = JSON.parse(raw); m = typeof d === 'string' ? d : (d.thongBao || d.ThongBao || ''); } catch (_) { m = raw.length <= 300 && !raw.trimStart().startsWith('<') ? raw : ''; }
      const e = new Error(m || (res.status === 403 ? 'Bạn không có quyền xuất đề này.' : res.status === 401 ? 'Phiên đăng nhập đã hết hạn.' : res.status === 404 ? 'Máy chủ chưa có API xuất file mới. Hãy thêm LichSuXuatController.cs.' : 'Không xuất được file (' + res.status + ')'));
      e.status = res.status; throw e;
    }
    const cd = res.headers.get('Content-Disposition') || '';
    const name = (cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i) || [])[1];
    const blob = await res.blob(), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name ? decodeURIComponent(name) : 'DeThi_' + id + '_' + kind;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return a.download;
  },
  approve: id => req('POST', '/api/Dethi/' + id + '/duyet'),
  reject: (id, reason) => req('POST', '/api/Dethi/' + id + '/tu-choi', reason),

  /* Tạo đề ngẫu nhiên trọn gói. info: { monHocId, tieuDe, thoiGianLam, tongDiem }
     rows: [{ chuongId, loaiCauHoi, doKho, soLuong, diemMoiCau }]
     Nếu bất kỳ bước nào lỗi thì xóa đề nháp vừa tạo (để không để lại đề dở dang) rồi ném lỗi. */
  async createRandom(info, rows, myId) {
    await req('POST', '/api/Dethi', { ...info, cachTao: 'Random' });
    const exam = (await this.list()).filter(e => e.nguoiTaoId === myId && e.cachTao === 'Random' && e.tieuDe === info.tieuDe.trim() && e.monHocId === info.monHocId)
      .sort((a, b) => b.id - a.id)[0];
    if (!exam) throw new Error('Đã tạo đề nhưng không tìm lại được để thêm ma trận. Hãy kiểm tra mục "Đề của tôi".');
    try {
      for (const r of rows) await req('POST', '/api/MaTranDe', { deThiId: exam.id, ...r });
      await this.generate(exam.id);
    } catch (ex) {
      try { await this.del(exam.id); } catch (_) { /* nếu xóa không được thì đề nháp còn lại ở "Đề của tôi" */ }
      throw ex;
    }
    return exam.id;
  }
};
