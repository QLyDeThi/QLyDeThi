
using Microsoft.AspNetCore.Mvc;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.NguoiDung;

namespace QLyDeThi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AuthService _service;

        public AuthController(AuthService service)
        {
            _service = service;
        }

        // Đăng nhập
        [HttpPost("dang-nhap")]
        public async Task<IActionResult> DangNhap(
            [FromBody] DangNhapDTO dto)
        {
            var ketQua = await _service.DangNhapAsync(dto);

            if (!ketQua.ThanhCong)
            {
                return Unauthorized(new
                {
                    thanhCong = false,
                    thongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                thanhCong = true,
                thongBao = ketQua.ThongBao,
                duLieu = ketQua.DuLieu
            });
        }

        // Kiểm tra thông tin người dùng từ JWT
        [HttpGet("thong-tin")]
        [Microsoft.AspNetCore.Authorization.Authorize]
        public IActionResult LayThongTin()
        {
            return Ok(new
            {
                thanhCong = true,
                id = User.FindFirst(
                    System.Security.Claims.ClaimTypes.NameIdentifier)?.Value,

                tenDangNhap = User.Identity?.Name,

                vaiTro = User.FindFirst(
                    System.Security.Claims.ClaimTypes.Role)?.Value,

                thongBao = "Token hợp lệ!"
            });
        }

    }
}
