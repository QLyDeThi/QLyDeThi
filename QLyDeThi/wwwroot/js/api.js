/* api.js - gọi máy chủ .NET. Phiên đăng nhập dùng cookie do server cấp. */
const API = {
  async req(method, url, body) {
    let res;
    try {
      res = await fetch(url, {
        method, credentials: 'same-origin',
        headers: body ? { 'Content-Type': 'application/json' } : {},
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (_) {
      const err = new Error('Không kết nối được máy chủ. Hãy chạy ứng dụng .NET (F5) rồi mở trang qua địa chỉ localhost.');
      err.status = 0; throw err;
    }
    const raw = await res.text();
    let data = null; try { data = JSON.parse(raw); } catch (_) { }
    if (!res.ok) {
      // Lỗi 500: in nguyên văn lỗi của server ra Console (F12) để biết nguyên nhân
      if (res.status >= 500) console.error('[LỖI MÁY CHỦ ' + res.status + '] ' + method + ' ' + url + '\n' + raw.slice(0, 2000));
      const valid = data && data.errors ? Object.values(data.errors).flat()[0] : '';
      const err = new Error((data && (data.thongBao || data.message || valid || data.title || data.detail))
        || (res.status === 401 ? 'Phiên đăng nhập đã hết hạn.' : res.status === 403 ? 'Bạn không có quyền thực hiện thao tác này.'
          : res.status >= 500 ? 'Máy chủ gặp lỗi (500). Mở Console (F12) để xem chi tiết lỗi.' : 'Lỗi (' + res.status + ')'));
      err.status = res.status; throw err;
    }
    return data;
  },
  login: (tenDangNhap, matKhau) => API.req('POST', '/api/auth/login', { tenDangNhap, matKhau }),
  logout: () => API.req('POST', '/api/auth/logout'),
  me: () => API.req('GET', '/api/auth/me'),
  users: {
    list: () => API.req('GET', '/api/NguoiDung'), add: d => API.req('POST', '/api/NguoiDung', d), edit: (id, d) => API.req('PUT', '/api/NguoiDung/' + id, d),
    lock: id => API.req('PATCH', '/api/NguoiDung/' + id + '/khoa'), unlock: id => API.req('PATCH', '/api/NguoiDung/' + id + '/mo-khoa')
  },
  subjects: {
    list: () => API.req('GET', '/api/MonHoc'), add: d => API.req('POST', '/api/MonHoc', d), edit: (id, d) => API.req('PUT', '/api/MonHoc/' + id, d),
    stop: id => API.req('PATCH', '/api/MonHoc/' + id + '/ngung-hoat-dong'), open: id => API.req('PATCH', '/api/MonHoc/' + id + '/mo-hoat-dong')
  },
  assign: {
    list: () => API.req('GET', '/api/PhanCongMonHoc'), add: d => API.req('POST', '/api/PhanCongMonHoc', d),
    del: (u, m) => API.req('DELETE', '/api/PhanCongMonHoc/' + u + '/' + m)
  }
};

/* Giá trị cột VaiTro trong CSDL  ->  vai trò của giao diện */
const ROLE_MAP = { QuanTriVien: 'admin', GiaoVien: 'teacher', TruongBoMon: 'approver', BoKhaoThi: 'examiner' };

const ROLE_REV = { admin: 'QuanTriVien', teacher: 'GiaoVien', approver: 'TruongBoMon', examiner: 'BoKhaoThi' };
