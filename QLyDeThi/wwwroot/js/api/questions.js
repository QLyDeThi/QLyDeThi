/* api/questions.js - ngân hàng câu hỏi (/api/CauHoi) và đáp án (/api/DapAn).
   GET /api/CauHoi trả mảng CauHoiDTO theo quyền:
     GiaoVien, TruongBoMon -> câu hỏi thuộc các môn được phân công (kể cả do người khác tạo)
     BoKhaoThi             -> tất cả
   Trường: id, monHocId, maMon, tenMon, chuongId, tenChuong, loaiCauHoi ("MultipleChoice" | "Essay"),
           noiDung, doKho (1 dễ, 2 trung bình, 3 khó), dapAnMau, nguoiTaoId, tenNguoiTao
   Đáp án: { id, cauHoiId, noiDung, laDapAnDung, diem }
     - Trắc nghiệm: diem phải = 0, đánh dấu laDapAnDung
     - Tự luận: mỗi dòng là một ý chấm điểm, diem > 0, laDapAnDung phải = false
   Chỉ NGƯỜI TẠO câu hỏi mới được sửa / xóa câu hỏi và đáp án của nó. Xóa câu hỏi kéo theo xóa đáp án.
   Máy chủ KHÔNG trả id của câu hỏi vừa thêm (chỉ trả lời nhắn), nên create() nạp lại danh sách để tìm id. */
import { req } from './http.js';

export const questionsApi = {
  list: () => req('GET', '/api/CauHoi'),
  answers: id => req('GET', '/api/DapAn/cau-hoi/' + id),

  /* Thêm câu hỏi kèm đáp án. Trả về id câu hỏi mới.
     Nếu thêm đáp án lỗi giữa chừng thì ném lỗi có err.cauHoiId (câu hỏi đã tạo rồi). */
  async create(body, answers, myId) {
    await req('POST', '/api/CauHoi', body);
    const mine = (await this.list()).filter(q => q.nguoiTaoId === myId && q.chuongId === body.chuongId && q.noiDung === body.noiDung.trim());
    const created = mine.sort((a, b) => b.id - a.id)[0];
    if (!created) throw new Error('Đã thêm câu hỏi nhưng không tìm lại được để thêm đáp án. Hãy mở câu hỏi vừa tạo rồi sửa để thêm đáp án.');
    try {
      for (const a of answers) await req('POST', '/api/DapAn', { cauHoiId: created.id, ...a });
    } catch (ex) {
      ex.message = 'Câu hỏi đã được tạo nhưng thêm đáp án bị lỗi: ' + ex.message + '. Hãy mở câu hỏi đó rồi sửa để thêm lại đáp án.';
      ex.cauHoiId = created.id;
      throw ex;
    }
    return created.id;
  },

  /* Sửa câu hỏi và đồng bộ đáp án: oldAnswers là danh sách hiện có, answers là danh sách mới
     (dòng có id = sửa, không có id = thêm, dòng cũ không còn = xóa) */
  async update(id, body, answers, oldAnswers) {
    await req('PUT', '/api/CauHoi/' + id, body);
    const keep = new Set(answers.filter(a => a.id).map(a => a.id));
    for (const o of oldAnswers) if (!keep.has(o.id)) await req('DELETE', '/api/DapAn/' + o.id);
    for (const a of answers) {
      const { id: aid, ...data } = a;
      if (aid) await req('PUT', '/api/DapAn/' + aid, data);
      else await req('POST', '/api/DapAn', { cauHoiId: id, ...data });
    }
  },

  del: id => req('DELETE', '/api/CauHoi/' + id)
};
