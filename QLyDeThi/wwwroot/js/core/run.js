/* core/run.js - chạy một thao tác gọi API: khóa nút khi đang chạy, báo thành công/lỗi,
   hết phiên hoặc phải đổi mật khẩu thì chuyển màn hình tương ứng.
   Mọi nút "Lưu", "Khóa", "Duyệt"... dùng hàm này. */
import { toast } from './toast.js';
import { handleAuthError } from './session.js';

export async function run(btn, fn, okMsg) {
  if (btn) btn.disabled = true;
  try {
    await fn();
    if (okMsg) toast(okMsg);
    return true;
  } catch (ex) {
    if (!handleAuthError(ex)) toast(ex.message, 'error');
    return false;
  } finally {
    if (btn) btn.disabled = false;
  }
}
