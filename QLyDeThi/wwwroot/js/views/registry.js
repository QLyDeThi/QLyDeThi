/* views/registry.js - DANH SÁCH màn hình. Mỗi dòng: 'vai-trò/khóa-màn-hình' -> file chứa màn hình đó.
   Màn hình nào chưa có dòng ở đây sẽ hiện views/placeholder.js.

   Quy ước thư mục:  views/admin/  views/teacher/  views/approver/  views/examiner/
   (màn hình dùng chung nhiều vai trò, ví dụ Thống kê, đặt ở views/shared/ và đăng ký cho từng vai trò).
   Màn hình đăng nhập, quên mật khẩu, đổi mật khẩu nằm riêng ở views/auth/ (không qua registry). */
import * as placeholder from './placeholder.js';

const VIEWS = {
  'admin/home':     () => import('./admin/home.js'),
  'admin/users':    () => import('./admin/users.js'),
  'admin/subjects': () => import('./admin/subjects.js'),
  'admin/assign':   () => import('./admin/assign.js'),
  'teacher/home':  () => import('./teacher/home.js'),
  'approver/home': () => import('./approver/home.js'),
  'examiner/home': () => import('./examiner/home.js')
};

export async function loadView(role, page) {
  const loader = VIEWS[role + '/' + page];
  return loader ? loader() : placeholder;
}
