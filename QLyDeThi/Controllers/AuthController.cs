using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.NguoiDung;

namespace QLyDeThi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly NguoiDungService _service;

        public AuthController(NguoiDungService service)
        {
            _service = service;
        }

        // POST /api/auth/login
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] DangNhapDTO dto)
        {
            var kq = await _service.DangNhapAsync(dto);

            if (!kq.ThanhCong)
            {
                return Unauthorized(new { thongBao = kq.ThongBao });
            }

            var nguoiDung = kq.NguoiDung!;

            // Vai trò lấy từ CSDL được ghi vào cookie đăng nhập
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, nguoiDung.Id.ToString()),
                new Claim(ClaimTypes.Name, nguoiDung.TenDangNhap),
                new Claim("HoTen", nguoiDung.HoTen),
                new Claim(ClaimTypes.Role, nguoiDung.VaiTro)
            };

            var identity = new ClaimsIdentity(
                claims, CookieAuthenticationDefaults.AuthenticationScheme);

            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(identity));

            return Ok(new { thongBao = kq.ThongBao, nguoiDung });
        }

        // POST /api/auth/logout
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(
                CookieAuthenticationDefaults.AuthenticationScheme);

            return Ok(new { thongBao = "Đã đăng xuất!" });
        }

        // GET /api/auth/me  - giao diện gọi khi tải lại trang để biết ai đang đăng nhập
        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            int id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            // Đọc lại CSDL để biết tài khoản còn hoạt động và vai trò hiện tại
            var nguoiDung = await _service.LayTheoIdAsync(id);

            if (nguoiDung == null || nguoiDung.HoatDong != true)
            {
                await HttpContext.SignOutAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme);
                return Unauthorized(new { thongBao = "Phiên đăng nhập không còn hợp lệ!" });
            }

            return Ok(new { nguoiDung });
        }
    }
}
