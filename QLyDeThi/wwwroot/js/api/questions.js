/* api/questions.js - ngân hàng câu hỏi (/api/CauHoi).
   GET trả mảng CauHoiDTO theo quyền:
     GiaoVien, TruongBoMon -> câu hỏi thuộc các môn được phân công
     BoKhaoThi             -> tất cả
   Trường: id, monHocId, maMon, tenMon, chuongId, tenChuong,
           loaiCauHoi ("MultipleChoice" | "Essay"), noiDung, doKho (1 dễ, 2 trung bình, 3 khó),
           dapAnMau, nguoiTaoId, tenNguoiTao */
import { req } from './http.js';

export const questionsApi = {
  list: () => req('GET', '/api/CauHoi')
};
