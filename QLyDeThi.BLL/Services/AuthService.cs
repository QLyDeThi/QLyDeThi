
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

using QLyDeThi.DAL.Repositories;
using QLyDeThi.DTO.NguoiDung;

namespace QLyDeThi.BLL.Services
{
    public class AuthService
    {
        private readonly NguoiDungRepository _repository;
        private readonly IConfiguration _configuration;

        public AuthService(
            NguoiDungRepository repository,
            IConfiguration configuration)
        {
            _repository = repository;
            _configuration = configuration;
        }

        // Xử lý đăng nhập
        public async Task<(bool ThanhCong, string ThongBao,
            DangNhapKetQuaDTO? DuLieu)> DangNhapAsync(DangNhapDTO dto)
        {
            // 1. Kiểm tra dữ liệu đầu vào
            if (string.IsNullOrWhiteSpace(dto.TenDangNhap) ||
                string.IsNullOrWhiteSpace(dto.MatKhau))
            {
                return (false, "Vui lòng nhập tên đăng nhập và mật khẩu!", null);
            }

            // 2. Tìm người dùng theo tên đăng nhập
            var nguoiDung = await _repository.LayTheoTenDangNhapAsync(
                dto.TenDangNhap.Trim());

            if (nguoiDung == null)
            {
                return (false, "Tên đăng nhập hoặc mật khẩu không chính xác!", null);
            }

            // 3. Kiểm tra tài khoản có đang hoạt động không
            if (nguoiDung.HoatDong != true)
            {
                return (false, "Tài khoản đã bị khóa!", null);
            }

            // 4. Kiểm tra mật khẩu bằng BCrypt
            bool matKhauHopLe = BCrypt.Net.BCrypt.Verify(
                dto.MatKhau,
                nguoiDung.MatKhauMaHoa);

            if (!matKhauHopLe)
            {
                return (false, "Tên đăng nhập hoặc mật khẩu không chính xác!", null);
            }

            // 5. Đọc cấu hình JWT
            string? key = _configuration["Jwt:Key"];
            string? issuer = _configuration["Jwt:Issuer"];
            string? audience = _configuration["Jwt:Audience"];

            int thoiGianHetHan = 60;

            if (int.TryParse(
                _configuration["Jwt:ExpirationMinutes"],
                out int soPhut))
            {
                thoiGianHetHan = soPhut;
            }

            if (string.IsNullOrWhiteSpace(key) ||
                string.IsNullOrWhiteSpace(issuer) ||
                string.IsNullOrWhiteSpace(audience))
            {
                throw new InvalidOperationException(
                    "Cấu hình JWT chưa đầy đủ!");
            }

            if (Encoding.UTF8.GetByteCount(key) < 32)
            {
                throw new InvalidOperationException(
                    "JWT Key phải có ít nhất 32 byte!");
            }

            // 6. Tạo các thông tin nhận dạng người dùng
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier,
                    nguoiDung.Id.ToString()),

                new Claim(ClaimTypes.Name,
                    nguoiDung.TenDangNhap),

                new Claim(ClaimTypes.Role,
                    nguoiDung.VaiTro),

                new Claim("MaNguoiDung",
                    nguoiDung.MaNguoiDung),

                new Claim("HoTen",
                    nguoiDung.HoTen)
            };

            // 7. Tạo khóa ký JWT
            var securityKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key));

            var signingCredentials = new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256);

            // 8. Xác định thời gian hết hạn
            DateTime hetHan = DateTime.UtcNow.AddMinutes(
                thoiGianHetHan);

            // 9. Tạo JWT Token
            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: hetHan,
                signingCredentials: signingCredentials
            );

            string tokenString =
                new JwtSecurityTokenHandler().WriteToken(token);

            // 10. Tạo DTO trả về
            var ketQua = new DangNhapKetQuaDTO
            {
                Token = tokenString,
                LoaiToken = "Bearer",
                HetHan = hetHan,

                NguoiDung = new NguoiDungDTO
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
            };

            return (true, "Đăng nhập thành công!", ketQua);
        }
    }
}
