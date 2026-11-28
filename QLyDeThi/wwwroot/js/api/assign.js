/* api/assign.js - phân công môn học cho giáo viên / trưởng bộ môn.
   Admin:  /api/PhanCongMonHoc (xem tất cả, thêm, hủy)
   GV/TBM: /api/PhanCongMonHoc/cua-toi (xem môn của chính mình) -> do PhanCongCuaToiController.cs cung cấp */
import { req } from './http.js';

export const assignApi = {
  /* Admin: trả về { [nguoiDungId]: [monHocId, ...] } */
  list: async () => {
    const map = {};
    (await req('GET', '/api/PhanCongMonHoc')).forEach(p => (map[p.nguoiDungId] = map[p.nguoiDungId] || []).push(p.monHocId));
    return map;
  },

  /* Giáo viên / Trưởng bộ môn: mảng { nguoiDungId, maNguoiDung, hoTen, vaiTro, monHocId, maMon, tenMon } */
  mine: async () => {
    try {
      return await req('GET', '/api/PhanCongMonHoc/cua-toi');
    } catch (ex) {
      if (ex.status === 404) {
        ex.message = 'Máy chủ chưa có API /api/PhanCongMonHoc/cua-toi. Hãy thêm file PhanCongCuaToiController.cs vào dự án rồi chạy lại.';
      }
      throw ex;
    }
  },

  add: (nguoiDungId, monHocId) => req('POST', '/api/PhanCongMonHoc', { nguoiDungId, monHocId }),
  del: (nguoiDungId, monHocId) => req('DELETE', '/api/PhanCongMonHoc/' + nguoiDungId + '/' + monHocId)
};
