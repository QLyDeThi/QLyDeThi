
using System.Net;
using System.Security.Cryptography;

using QLyDeThi.DAL.Repositories;
using QLyDeThi.DAL.Entities;
using QLyDeThi.DTO.NguoiDung;

namespace QLyDeThi.BLL.Services
{
    public class NguoiDungService
    {
        private readonly NguoiDungRepository _repository;
        private readonly IEmailService _emailService;

        public NguoiDungService(
            NguoiDungRepository repository,
            IEmailService emailService)
        {
            _repository = repository;
            _emailService = emailService;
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

        // Tạo người dùng mới và gửi thông tin tài khoản qua email
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            TaoNguoiDungDTO dto)
        {
            // 1. Kiểm tra dữ liệu bắt buộc
            if (string.IsNullOrWhiteSpace(dto.MaNguoiDung) ||
                string.IsNullOrWhiteSpace(dto.TenDangNhap) ||
                string.IsNullOrWhiteSpace(dto.HoTen) ||
                string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.VaiTro))
            {
                return (false, "Vui lòng nhập đầy đủ thông tin bắt buộc!");
            }

            // 2. Chuẩn hóa dữ liệu
            string maNguoiDung = dto.MaNguoiDung.Trim();
            string tenDangNhap = dto.TenDangNhap.Trim();
            string hoTen = dto.HoTen.Trim();
            string email = dto.Email.Trim();

            // 3. Kiểm tra mã người dùng
            if (await _repository.KiemTraMaNguoiDungAsync(maNguoiDung))
            {
                return (false, "Mã người dùng đã tồn tại!");
            }

            // 4. Kiểm tra tên đăng nhập
            if (await _repository.KiemTraTenDangNhapAsync(tenDangNhap))
            {
                return (false, "Tên đăng nhập đã tồn tại!");
            }

            // 5. Kiểm tra email
            if (await _repository.KiemTraEmailAsync(email))
            {
                return (false, "Email đã tồn tại!");
            }

            // 6. Kiểm tra vai trò hợp lệ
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

            // 7. Tạo mật khẩu tạm thời
            string matKhauTamThoi = TaoMatKhauTamThoi();

            // 8. Mã hóa mật khẩu bằng BCrypt
            string matKhauMaHoa =
                BCrypt.Net.BCrypt.HashPassword(matKhauTamThoi);

            // 9. Tạo tài khoản ở trạng thái chưa kích hoạt
            var nguoiDung = new Nguoidung
            {
                MaNguoiDung = maNguoiDung,
                TenDangNhap = tenDangNhap,
                MatKhauMaHoa = matKhauMaHoa,
                HoTen = hoTen,
                Email = email,
                SoDienThoai = dto.SoDienThoai,
                VaiTro = dto.VaiTro,
                HoatDong = false,
                BatDoiMatKhau = true,
                NgayTao = DateTime.Now
            };

            // 10. Lưu tài khoản vào database
            await _repository.ThemAsync(nguoiDung);

            // 11. Chuẩn bị nội dung email
            string hoTenHtml = WebUtility.HtmlEncode(hoTen);
            string tenDangNhapHtml = WebUtility.HtmlEncode(tenDangNhap);
            string matKhauHtml = WebUtility.HtmlEncode(matKhauTamThoi);

            string tieuDe =
                "Thông tin tài khoản hệ thống quản lý đề thi";

            string noiDungHtml = $@"
                <div style='font-family:Arial,sans-serif;line-height:1.7'>
                    <h2>Thông tin tài khoản</h2>
                    <p>Xin chào <strong>{hoTenHtml}</strong>,</p>
                    <p>Tài khoản của bạn đã được quản trị viên khởi tạo.</p>

                    <div style='padding:15px;background:#f5f5f5;border-radius:8px'>
                        <p><strong>Tên đăng nhập:</strong> {tenDangNhapHtml}</p>
                        <p><strong>Mật khẩu tạm thời:</strong> {matKhauHtml}</p>
                    </div>

                    <p>
                        Vui lòng đăng nhập và đổi mật khẩu ngay trong lần
                        đăng nhập đầu tiên.
                    </p>

                    <p>
                        Vì lý do bảo mật, không chia sẻ thông tin đăng nhập
                        với người khác.
                    </p>

                    <p>Trân trọng!</p>
                </div>";

            string noiDungText =
                $"Xin chào {hoTen},\n\n" +
                $"Tên đăng nhập: {tenDangNhap}\n" +
                $"Mật khẩu tạm thời: {matKhauTamThoi}\n\n" +
                "Vui lòng đăng nhập và đổi mật khẩu ngay trong lần đăng nhập đầu tiên.";

            // 12. Gửi email thông tin tài khoản
            try
            {
                await _emailService.SendEmailAsync(
                    recipientEmail: email,
                    subject: tieuDe,
                    htmlBody: noiDungHtml,
                    plainTextBody: noiDungText,
                    nguoiDungId: nguoiDung.Id,
                    loaiEmail: "GuiThongTinTaiKhoan"
                );
            }
            catch (Exception)
            {
                return (
                    true,
                    "Tài khoản đã được tạo nhưng gửi email thất bại. " +
                    "Tài khoản hiện đang bị khóa. " +
                    "Vui lòng kiểm tra nhật ký gửi email và xử lý gửi lại."
                );
            }

            // 13. Chỉ kích hoạt tài khoản khi gửi email thành công
            nguoiDung.HoatDong = true;

            await _repository.CapNhatAsync(nguoiDung);

            return (
                true,
                "Tạo tài khoản thành công! " +
                "Thông tin đăng nhập đã được gửi đến email người dùng."
            );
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

            if (dto.HoatDong.HasValue)
            {
                nguoiDung.HoatDong = dto.HoatDong.Value;
            }

            if (dto.BatDoiMatKhau.HasValue)
            {
                nguoiDung.BatDoiMatKhau = dto.BatDoiMatKhau.Value;
            }

            // 6. Lưu thay đổi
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

            if (hoatDong)
            {
                return (true, "Mở khóa tài khoản thành công!");
            }

            return (true, "Khóa tài khoản thành công!");
        }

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

            // 3. Kiểm tra mật khẩu
            bool matKhauDung = false;

            if (nguoiDung != null)
            {
                try
                {
                    matKhauDung = BCrypt.Net.BCrypt.Verify(
                        dto.MatKhau,
                        nguoiDung.MatKhauMaHoa
                    );
                }
                catch (BCrypt.Net.SaltParseException)
                {
                    matKhauDung = false;
                }
            }

            // 4. Thông báo chung để không tiết lộ tài khoản tồn tại
            if (nguoiDung == null || !matKhauDung)
            {
                return (false, "Sai tên đăng nhập hoặc mật khẩu!", null);
            }

            // 5. Kiểm tra trạng thái tài khoản
            if (nguoiDung.HoatDong != true)
            {
                return (
                    false,
                    "Tài khoản đã bị khóa, vui lòng liên hệ quản trị viên!",
                    null
                );
            }

            // 6. Trả về thông tin người dùng
            return (
                true,
                "Đăng nhập thành công!",
                new NguoiDungDTO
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
                }
            );
        }


        public async Task<(bool ThanhCong, string ThongBao)> DoiMatKhauLanDauAsync(
            int nguoiDungId,
            DoiMatKhauLanDauDTO dto)
        {
            if (string.IsNullOrWhiteSpace(dto.MatKhauHienTai) ||
                string.IsNullOrWhiteSpace(dto.MatKhauMoi) ||
                string.IsNullOrWhiteSpace(dto.XacNhanMatKhauMoi))
            {
                return (false, "Vui lòng nhập đầy đủ thông tin!");
            }

            if (dto.MatKhauMoi.Length < 8)
            {
                return (false, "Mật khẩu mới phải có ít nhất 8 ký tự!");
            }

            if (dto.MatKhauMoi != dto.XacNhanMatKhauMoi)
            {
                return (false, "Mật khẩu xác nhận không khớp!");
            }

            var nguoiDung = await _repository.LayTheoIdAsync(nguoiDungId);

            if (nguoiDung == null || nguoiDung.HoatDong != true)
            {
                return (false, "Tài khoản không tồn tại hoặc đã bị khóa!");
            }

            if (nguoiDung.BatDoiMatKhau != true)
            {
                return (false, "Tài khoản không yêu cầu đổi mật khẩu lần đầu!");
            }

            bool matKhauDung;

            try
            {
                matKhauDung = BCrypt.Net.BCrypt.Verify(
                    dto.MatKhauHienTai,
                    nguoiDung.MatKhauMaHoa
                );
            }
            catch (BCrypt.Net.SaltParseException)
            {
                matKhauDung = false;
            }

            if (!matKhauDung)
            {
                return (false, "Mật khẩu hiện tại không chính xác!");
            }

            if (BCrypt.Net.BCrypt.Verify(dto.MatKhauMoi, nguoiDung.MatKhauMaHoa))
            {
                return (false, "Mật khẩu mới phải khác mật khẩu hiện tại!");
            }

            nguoiDung.MatKhauMaHoa =
                BCrypt.Net.BCrypt.HashPassword(dto.MatKhauMoi);

            nguoiDung.BatDoiMatKhau = false;

            await _repository.CapNhatAsync(nguoiDung);

            return (true, "Đổi mật khẩu thành công! Bạn có thể sử dụng hệ thống.");
        }


        // Sinh mật khẩu tạm thời ngẫu nhiên, bảo mật
        private static string TaoMatKhauTamThoi()
        {
            const string chuHoa = "ABCDEFGHJKLMNPQRSTUVWXYZ";
            const string chuThuong = "abcdefghijkmnopqrstuvwxyz";
            const string chuSo = "23456789";
            const string kyTuDacBiet = "!@#$%&*";

            string tatCaKyTu = chuHoa + chuThuong + chuSo + kyTuDacBiet;

            var matKhau = new List<char>
            {
                chuHoa[RandomNumberGenerator.GetInt32(chuHoa.Length)],
                chuThuong[RandomNumberGenerator.GetInt32(chuThuong.Length)],
                chuSo[RandomNumberGenerator.GetInt32(chuSo.Length)],
                kyTuDacBiet[RandomNumberGenerator.GetInt32(kyTuDacBiet.Length)]
            };

            while (matKhau.Count < 16)
            {
                matKhau.Add(
                    tatCaKyTu[RandomNumberGenerator.GetInt32(tatCaKyTu.Length)]
                );
            }

            // Trộn ngẫu nhiên các ký tự
            for (int i = matKhau.Count - 1; i > 0; i--)
            {
                int j = RandomNumberGenerator.GetInt32(i + 1);
                (matKhau[i], matKhau[j]) = (matKhau[j], matKhau[i]);
            }

            return new string(matKhau.ToArray());
        }
    }
}
