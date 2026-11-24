using QLyDeThi.DAL.Repositories;
using QLyDeThi.DTO.NguoiDung;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.BLL.Services
{
    public class NguoiDungService
    {
        private readonly NguoiDungRepository _repository;

        public NguoiDungService(NguoiDungRepository repository)
        {
            _repository = repository;
        }

        // Lấy danh sách người dùng
        public async Task<List<NguoiDungDTO>> LayDanhSachAsync()
        {
            var danhSach = await _repository.LayDanhSachAsync();

            return danhSach.Select(x => new NguoiDungDTO
            {
                Id = x.Id,
                MaNguoiDung = x.MaNguoiDung,
                TenDangNhap = x.TenDangNhap,
                HoTen = x.HoTen,
                Email = x.Email,
                SoDienThoai = x.SoDienThoai,
                VaiTro = x.VaiTro,
                HoatDong = x.HoatDong,
                BatDoiMatKhau = x.BatDoiMatKhau,
                NgayTao = x.NgayTao
            }).ToList();
        }

        // Lấy thông tin người dùng theo ID
        public async Task<NguoiDungDTO?> LayTheoIdAsync(int id)
        {
            var nguoiDung = await _repository.LayTheoIdAsync(id);

            if (nguoiDung == null)
            {
                return null;
            }

            return new NguoiDungDTO
            {
                Id = nguoiDung.Id,
                MaNguoiDung = nguoiDung.MaNguoiDung,
                TenDangNhap = nguoiDung.TenDangNhap,
                HoTen = nguoiDung.HoTen,
                Email = nguoiDung.Email,
                SoDienThoai = nguoiDung.SoDienThoai,
                VaiTro = nguoiDung.VaiTro,
                HoatDong = nguoiDung.HoatDong,
                BatDoiMatKhau = nguoiDung.BatDoiMatKhau,
                NgayTao = nguoiDung.NgayTao
            };
        }

        // Thêm người dùng mới
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            TaoNguoiDungDTO dto)
        {
            // 1. Kiểm tra dữ liệu bắt buộc
            if (string.IsNullOrWhiteSpace(dto.MaNguoiDung) ||
                string.IsNullOrWhiteSpace(dto.TenDangNhap) ||
                string.IsNullOrWhiteSpace(dto.MatKhau) ||
                string.IsNullOrWhiteSpace(dto.HoTen) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.VaiTro))
            {
                return (false, "Vui lòng nhập đầy đủ thông tin bắt buộc!");
            }

            // 2. Kiểm tra mã người dùng
            if (await _repository.KiemTraMaNguoiDungAsync(dto.MaNguoiDung))
            {
                return (false, "Mã người dùng đã tồn tại!");
            }

            // 3. Kiểm tra tên đăng nhập
            if (await _repository.KiemTraTenDangNhapAsync(dto.TenDangNhap))
            {
                return (false, "Tên đăng nhập đã tồn tại!");
            }

            // 4. Kiểm tra email
            if (await _repository.KiemTraEmailAsync(dto.Email))
            {
                return (false, "Email đã tồn tại!");
            }

            // 5. Kiểm tra vai trò hợp lệ
            var vaiTroHopLe = new[]
            {
                "QuanTriVien",
                "GiaoVien",
                "TruongBoMon",
                "BoKhaoThi"
            };

            if (!vaiTroHopLe.Contains(dto.VaiTro))
            {
                return (false, "Vai trò không hợp lệ!");
            }

            // 6. Mã hóa mật khẩu
            string matKhauMaHoa =
                BCrypt.Net.BCrypt.HashPassword(dto.MatKhau);

            // 7. Tạo đối tượng người dùng
            var nguoiDung = new Nguoidung
            {
                MaNguoiDung = dto.MaNguoiDung.Trim(),
                TenDangNhap = dto.TenDangNhap.Trim(),
                MatKhauMaHoa = matKhauMaHoa,
                HoTen = dto.HoTen.Trim(),
                Email = dto.Email.Trim(),
                SoDienThoai = dto.SoDienThoai,
                VaiTro = dto.VaiTro,
                HoatDong = true,
                BatDoiMatKhau = false,
                NgayTao = DateTime.Now
            };

            // 8. Lưu vào database
            await _repository.ThemAsync(nguoiDung);

            return (true, "Thêm người dùng thành công!");
        }

        // Cập nhật thông tin người dùng
        public async Task<(bool ThanhCong, string ThongBao, bool KhongTimThay)>
            CapNhatAsync(int id, CapNhatNguoiDungDTO dto)
        {
            // 1. Kiểm tra người dùng có tồn tại không
            var nguoiDung = await _repository.LayTheoIdAsync(id);

            if (nguoiDung == null)
            {
                return (false, "Không tìm thấy người dùng!", true);
            }

            // 2. Kiểm tra thông tin bắt buộc
            if (string.IsNullOrWhiteSpace(dto.HoTen) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.VaiTro))
            {
                return (false, "Vui lòng nhập đầy đủ thông tin bắt buộc!", false);
            }

            // 3. Kiểm tra email có bị người khác sử dụng không
            if (await _repository.KiemTraEmailAsync(dto.Email.Trim(), id))
            {
                return (false, "Email đã được người dùng khác sử dụng!", false);
            }

            // 4. Kiểm tra vai trò hợp lệ
            var vaiTroHopLe = new[]
            {
                "QuanTriVien",
                "GiaoVien",
                "TruongBoMon",
                "BoKhaoThi"
            };

            if (!vaiTroHopLe.Contains(dto.VaiTro))
            {
                return (false, "Vai trò không hợp lệ!", false);
            }

            // 5. Cập nhật thông tin
            nguoiDung.HoTen = dto.HoTen.Trim();
            nguoiDung.Email = dto.Email.Trim();
            nguoiDung.SoDienThoai = dto.SoDienThoai;
            nguoiDung.VaiTro = dto.VaiTro;

            // Chỉ cập nhật nếu DTO có truyền giá trị
            if (dto.HoatDong.HasValue)
            {
                nguoiDung.HoatDong = dto.HoatDong.Value;
            }

            if (dto.BatDoiMatKhau.HasValue)
            {
                nguoiDung.BatDoiMatKhau = dto.BatDoiMatKhau.Value;
            }

            // 6. Lưu thay đổi xuống database
            await _repository.CapNhatAsync(nguoiDung);

            return (true, "Cập nhật người dùng thành công!", false);
        }

        // Khóa hoặc mở khóa tài khoản
        public async Task<(bool ThanhCong, string ThongBao)>
            CapNhatTrangThaiAsync(int id, bool hoatDong)
        {
            // 1. Kiểm tra người dùng có tồn tại không
            var nguoiDung = await _repository.LayTheoIdAsync(id);

            if (nguoiDung == null)
            {
                return (false, "Không tìm thấy người dùng!");
            }

            // 2. Cập nhật trạng thái tài khoản
            nguoiDung.HoatDong = hoatDong;

            // 3. Lưu xuống database
            await _repository.CapNhatAsync(nguoiDung);

            // 4. Trả về kết quả
            if (hoatDong)
            {
                return (true, "Mở khóa tài khoản thành công!");
            }

            return (true, "Khóa tài khoản thành công!");
        }
        // ===== DÁN HÀM NÀY VÀO TRONG class NguoiDungService (trước dấu } cuối cùng) =====

        // Đăng nhập: kiểm tra mật khẩu BCrypt và trạng thái tài khoản
        public async Task<(bool ThanhCong, string ThongBao, NguoiDungDTO? NguoiDung)>
            DangNhapAsync(DangNhapDTO dto)
        {
            // 1. Kiểm tra dữ liệu nhập
            if (string.IsNullOrWhiteSpace(dto.TenDangNhap) ||
                string.IsNullOrWhiteSpace(dto.MatKhau))
            {
                return (false, "Vui lòng nhập tên đăng nhập và mật khẩu!", null);
            }

            // 2. Tìm người dùng theo tên đăng nhập
            var nguoiDung = await _repository
                .LayTheoTenDangNhapAsync(dto.TenDangNhap.Trim());

            // 3. Kiểm tra mật khẩu (so với chuỗi BCrypt trong cột MatKhauMaHoa)
            bool matKhauDung = false;

            if (nguoiDung != null)
            {
                try
                {
                    matKhauDung = BCrypt.Net.BCrypt.Verify(
                        dto.MatKhau, nguoiDung.MatKhauMaHoa);
                }
                catch (BCrypt.Net.SaltParseException)
                {
                    // Mật khẩu trong CSDL không phải chuỗi BCrypt hợp lệ
                    matKhauDung = false;
                }
            }

            // Dùng chung một thông báo để không lộ tài khoản nào tồn tại
            if (nguoiDung == null || !matKhauDung)
            {
                return (false, "Sai tên đăng nhập hoặc mật khẩu!", null);
            }

            // 4. Tài khoản bị khóa
            if (nguoiDung.HoatDong != true)
            {
                return (false,
                    "Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên!",
                    null);
            }

            // 5. Trả về thông tin (không có mật khẩu)
            return (true, "Đăng nhập thành công!", new NguoiDungDTO
            {
                Id = nguoiDung.Id,
                MaNguoiDung = nguoiDung.MaNguoiDung,
                TenDangNhap = nguoiDung.TenDangNhap,
                HoTen = nguoiDung.HoTen,
                Email = nguoiDung.Email,
                SoDienThoai = nguoiDung.SoDienThoai,
                VaiTro = nguoiDung.VaiTro,
                HoatDong = nguoiDung.HoatDong,
                BatDoiMatKhau = nguoiDung.BatDoiMatKhau,
                NgayTao = nguoiDung.NgayTao
            });
        }

    }
}
