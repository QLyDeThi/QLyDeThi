/* api/http.js - hàm gọi máy chủ .NET dùng chung. Phiên đăng nhập dùng cookie do server cấp.
   Mỗi nhóm chức năng có file riêng trong thư mục api/ và đều gọi qua req() này.

   Server trả lỗi theo 3 kiểu, req() xử lý hết:
     - JSON  { thongBao: "..." }            (Auth, NguoiDung, MonHoc, PhanCong...)
     - chuỗi thường  "Không tìm thấy..."     (CauHoi, Dethi: BadRequest("..."), Unauthorized("..."))
     - không có nội dung (Forbid())         -> dùng thông báo mặc định theo mã lỗi
   Riêng 403 { batDoiMatKhau: true } (Program.cs chặn khi chưa đổi mật khẩu lần đầu):
   lỗi ném ra có err.batDoiMatKhau = true để giao diện chuyển sang màn hình đổi mật khẩu. */

export async function req(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method, credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (_) {
    const err = new Error('Không kết nối được máy chủ. Hãy chạy ứng dụng .NET (F5) rồi mở trang qua địa chỉ localhost.');
    err.status = 0;
    throw err;
  }

  const raw = await res.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch (_) { data = null; }

  if (!res.ok) {
    /* Lỗi 500: in nguyên văn lỗi của server ra Console (F12) để biết nguyên nhân */
    if (res.status >= 500) console.error('[LỖI MÁY CHỦ ' + res.status + '] ' + method + ' ' + url + '\n' + raw.slice(0, 2000));

    const fromJson = data && typeof data === 'object'
      ? (data.thongBao || data.ThongBao || data.message || (data.errors ? Object.values(data.errors).flat()[0] : '') || data.title || data.detail)
      : '';
    const fromText = typeof data === 'string' ? data
      : (data === null && raw && raw.length <= 300 && !raw.trimStart().startsWith('<') ? raw : '');

    const err = new Error(fromJson || fromText
      || (res.status === 401 ? 'Phiên đăng nhập đã hết hạn.'
        : res.status === 403 ? 'Bạn không có quyền thực hiện thao tác này.'
          : res.status === 404 ? 'Máy chủ không có API này (404): ' + url
            : res.status >= 500 ? 'Máy chủ gặp lỗi (500). Mở Console (F12) để xem chi tiết lỗi.'
              : 'Lỗi (' + res.status + ')'));
    err.status = res.status;
    err.batDoiMatKhau = !!(data && typeof data === 'object' && data.batDoiMatKhau);
    throw err;
  }
  return data !== null ? data : (raw || null);
}
