/* api/auth.js - đăng nhập, quên mật khẩu (OTP), đổi mật khẩu lần đầu. Khớp AuthController.
   Đăng nhập thành công -> { thongBao, nguoiDung }, nguoiDung.batDoiMatKhau = true nghĩa là phải đổi mật khẩu trước. */
import { req } from './http.js';

export const authApi = {
  login: (tenDangNhap, matKhau) => req('POST', '/api/auth/login', { tenDangNhap, matKhau }),
  logout: () => req('POST', '/api/auth/logout'),
  me: () => req('GET', '/api/auth/me'),

  /* Bước 1 quên mật khẩu: gửi mã OTP (6 số, hiệu lực 10 phút) về email. Luôn trả thành công để không lộ email có tồn tại hay không */
  forgotPassword: email => req('POST', '/api/auth/forgot-password', { email }),

  /* Bước 2: nhập OTP + mật khẩu mới (tối thiểu 8 ký tự). Sai OTP 5 lần thì phải xin mã mới */
  resetPassword: ({ email, maOtp, matKhauMoi, xacNhanMatKhauMoi }) =>
    req('POST', '/api/auth/reset-password', { email, maOtp, matKhauMoi, xacNhanMatKhauMoi }),

  /* Đổi mật khẩu lần đầu (tài khoản do admin tạo, mật khẩu tạm gửi qua email) */
  changePassword: ({ matKhauHienTai, matKhauMoi, xacNhanMatKhauMoi }) =>
    req('POST', '/api/auth/change-password', { matKhauHienTai, matKhauMoi, xacNhanMatKhauMoi })
};
