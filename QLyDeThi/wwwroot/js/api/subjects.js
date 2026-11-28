/* api/subjects.js - API môn học (/api/MonHoc).
   Dùng bởi: views/admin/subjects.js, views/admin/assign.js
   Body khi thêm/sửa: { maMon, tenMon } */
import { req } from './http.js';

export const mapSubject = x => ({ id: x.id, code: x.maMon, name: x.tenMon, active: x.hoatDong === true });

export const subjectsApi = {
  list: async () => (await req('GET', '/api/MonHoc')).map(mapSubject),
  add: body => req('POST', '/api/MonHoc', body),
  edit: (id, body) => req('PUT', '/api/MonHoc/' + id, body),
  stop: id => req('PATCH', '/api/MonHoc/' + id + '/ngung-hoat-dong'),
  open: id => req('PATCH', '/api/MonHoc/' + id + '/mo-hoat-dong')
};
