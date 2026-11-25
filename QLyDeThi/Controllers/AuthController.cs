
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
        private readonly XacMinhOtpService _otpService;

        public AuthController(
            NguoiDungService service,
            XacMinhOtpService otpService)
        {
            _service = service;
            _otpService = otpService;
        }

        // Đăng nhập
        [AllowAnonymous]
        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] DangNhapDTO dto)
        {
            var kq = await _service.DangNhapAsync(dto);

            if (!kq.ThanhCong)
            {
                return Unauthorized(new
                {
                    thongBao = kq.ThongBao
                });
            }

            var nguoiDung = kq.NguoiDung!;

            var claims = new List<Claim>
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    nguoiDung.Id.ToString()),

                new Claim(
                    ClaimTypes.Name,
                    nguoiDung.TenDangNhap),

                new Claim("HoTen", nguoiDung.HoTen),

                new Claim(
                    ClaimTypes.Role,
                    nguoiDung.VaiTro)
            };

            var identity = new ClaimsIdentity(
                claims,
                CookieAuthenticationDefaults.AuthenticationScheme
            );

            await HttpContext.SignInAsync(
                CookieAuthenticationDefaults.AuthenticationScheme,
                new ClaimsPrincipal(identity)
            );

            return Ok(new
            {
                thongBao = kq.ThongBao,
                nguoiDung
            });
        }

        // Yêu cầu gửi OTP quên mật khẩu
        [AllowAnonymous]
        [HttpPost("forgot-password")]
        public async Task<IActionResult> QuenMatKhau(
            [FromBody] YeuCauOtpQuenMatKhauDTO dto)
        {
            var kq = await _otpService
                .YeuCauOtpQuenMatKhauAsync(dto);

            if (!kq.ThanhCong)
            {
                return BadRequest(new
                {
                    thanhCong = false,
                    thongBao = kq.ThongBao
                });
            }

            return Ok(new
            {
                thanhCong = true,
                thongBao = kq.ThongBao
            });
        }

        // Xác minh OTP và đặt lại mật khẩu
        [AllowAnonymous]
        [HttpPost("reset-password")]
        public async Task<IActionResult> DatLaiMatKhau(
            [FromBody] DatLaiMatKhauDTO dto)
        {
            var kq = await _otpService
                .DatLaiMatKhauAsync(dto);

            if (!kq.ThanhCong)
            {
                return BadRequest(new
                {
                    thanhCong = false,
                    thongBao = kq.ThongBao
                });
            }

            return Ok(new
            {
                thanhCong = true,
                thongBao = kq.ThongBao
            });
        }

        // Đổi mật khẩu lần đầu
        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> DoiMatKhauLanDau(
            [FromBody] DoiMatKhauLanDauDTO dto)
        {
            var idClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(idClaim, out int id))
            {
                return Unauthorized(new
                {
                    thanhCong = false,
                    thongBao = "Phiên đăng nhập không hợp lệ!"
                });
            }

            var kq = await _service
                .DoiMatKhauLanDauAsync(id, dto);

            if (!kq.ThanhCong)
            {
                return BadRequest(new
                {
                    thanhCong = false,
                    thongBao = kq.ThongBao
                });
            }

            return Ok(new
            {
                thanhCong = true,
                thongBao = kq.ThongBao
            });
        }

        // Đăng xuất
        [Authorize]
        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            await HttpContext.SignOutAsync(
                CookieAuthenticationDefaults.AuthenticationScheme
            );

            return Ok(new
            {
                thongBao = "Đã đăng xuất!"
            });
        }

        // Lấy thông tin tài khoản đang đăng nhập
        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> Me()
        {
            var idClaim = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (!int.TryParse(idClaim, out int id))
            {
                return Unauthorized(new
                {
                    thongBao = "Phiên đăng nhập không hợp lệ!"
                });
            }

            var nguoiDung = await _service.LayTheoIdAsync(id);

            if (nguoiDung == null || nguoiDung.HoatDong != true)
            {
                await HttpContext.SignOutAsync(
                    CookieAuthenticationDefaults.AuthenticationScheme
                );

                return Unauthorized(new
                {
                    thongBao = "Phiên đăng nhập không còn hợp lệ!"
                });
            }

            return Ok(new
            {
                nguoiDung
            });
        }
    }
}
