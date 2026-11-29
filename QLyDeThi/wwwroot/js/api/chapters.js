/* api/chapters.js - chương của môn học (/api/Chuong).
   GET trả MỌI chương của mọi môn: { id, monHocId, maMon, tenMon, tenChuong, thuTu } (đã sắp theo môn, thứ tự)
   Thêm / sửa / xóa chỉ dành cho Giáo viên được phân công môn đó.
   Máy chủ không cho trùng tên chương hoặc trùng thứ tự trong cùng môn, và không cho xóa chương đã có câu hỏi hoặc ma trận. */
import { req } from './http.js';

export const chaptersApi = {
  list: () => req('GET', '/api/Chuong'),
  add: ({ monHocId, tenChuong, thuTu }) => req('POST', '/api/Chuong', { monHocId, tenChuong, thuTu }),
  edit: (id, { tenChuong, thuTu }) => req('PUT', '/api/Chuong/' + id, { tenChuong, thuTu }),
  del: id => req('DELETE', '/api/Chuong/' + id)
};
