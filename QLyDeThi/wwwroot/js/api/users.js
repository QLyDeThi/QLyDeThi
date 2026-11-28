/* api/users.js - API tài khoản người dùng (/api/NguoiDung, chỉ QuanTriVien).
   Dùng bởi: views/admin/home.js, và các màn hình quản lý tài khoản.
   Thêm tài khoản (TaoNguoiDungDTO): { maNguoiDung, tenDangNhap, hoTen, email, soDienThoai, vaiTro }
     -> KHÔNG có mật khẩu: server tự sinh mật khẩu tạm và gửi qua email.
   Sửa tài khoản (CapNhatNguoiDungDTO): { hoTen, email, soDienThoai, vaiTro, hoatDong, batDoiMatKhau }
   vaiTro: QuanTriVien | GiaoVien | TruongBoMon | BoKhaoThi */
import { req } from './http.js';
import { ROLE_MAP } from '../config/roles.js';

/* Dữ liệu server (NguoiDungDTO) -> dạng giao diện dùng */
export const mapUser = x => ({
  id: x.id,
  code: x.maNguoiDung || '',
  username: x.tenDangNhap,
  fullName: x.hoTen,
  email: x.email || '',
  phone: x.soDienThoai || '',
  role: ROLE_MAP[x.vaiTro] || x.vaiTro,
  active: x.hoatDong === true,
  mustChangePassword: x.batDoiMatKhau === true,
  createdAt: x.ngayTao
});

export const usersApi = {
  list: async () => (await req('GET', '/api/NguoiDung')).map(mapUser),
  add: body => req('POST', '/api/NguoiDung', body),
  edit: (id, body) => req('PUT', '/api/NguoiDung/' + id, body),
  lock: id => req('PATCH', '/api/NguoiDung/' + id + '/khoa'),
  unlock: id => req('PATCH', '/api/NguoiDung/' + id + '/mo-khoa')
};
