/* core/state.js - trạng thái dùng chung của ứng dụng (một nơi duy nhất) */
export const S = {
  user: null,          // { id, username, fullName, email, role }  role: admin | teacher | approver | examiner
  page: 'home',        // màn hình đang mở (khóa trong config/roles.js)
  readAll: false,      // đã bấm "đánh dấu đã đọc" ở chuông thông báo
  badges: {},          // số hiện trên menu, ví dụ { pending: 3 }, do từng màn hình cập nhật
  notifications: [],   // [{ ico, c, title, sub }] hiện ở chuông thông báo
  sideCard: ''         // HTML thẻ tiến độ ở cuối sidebar (rỗng thì ẩn)
};
