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
  'teacher/home':      () => import('./teacher/home.js'),
  'teacher/chapters':  () => import('./teacher/chapters.js'),
  'teacher/questions': () => import('./teacher/questions.js'),
  'teacher/create':    () => import('./teacher/create.js'),
  'teacher/myexams':   () => import('./teacher/myexams.js'),
  'teacher/stats':     () => import('./teacher/stats.js'),
  'approver/home': () => import('./approver/home.js'),
  'approver/pending': () => import('./approver/pending.js'),
  'approver/history': () => import('./approver/history.js'),
  'approver/stats':   () => import('./approver/stats.js'),
  'approver/mysubjects': () => import('./shared/my-subjects.js'),
  'teacher/mysubjects':  () => import('./shared/my-subjects.js'),
  'examiner/home': () => import('./examiner/home.js'),
  'examiner/approved': () => import('./examiner/approved.js'),
  'examiner/exports': () => import('./examiner/exports.js'),
  'examiner/stats': () => import('./examiner/stats.js')
};

export async function loadView(role, page) {
  const loader = VIEWS[role + '/' + page];
  return loader ? loader() : placeholder;
}
