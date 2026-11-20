
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.Chuong;

namespace QLyDeThi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ChuongController : ControllerBase
    {
        private readonly ChuongService _service;

        public ChuongController(ChuongService service)
        {
            _service = service;
        }

        // Lấy ID người dùng từ JWT
        private int LayNguoiDungId()
        {
            var id = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            return int.TryParse(id, out int nguoiDungId)
                ? nguoiDungId
                : 0;
        }

        // GET: api/Chuong
        // Tất cả vai trò đã đăng nhập đều được xem
        [HttpGet]
        public async Task<IActionResult> LayDanhSach()
        {
            var ketQua = await _service.LayDanhSachAsync();

            return Ok(ketQua);
        }

        // GET: api/Chuong/mon-hoc/1
        [HttpGet("mon-hoc/{monHocId}")]
        public async Task<IActionResult> LayTheoMonHoc(int monHocId)
        {
            if (monHocId <= 0)
                return BadRequest(new { thongBao = "ID môn học không hợp lệ." });

            var ketQua =
                await _service.LayTheoMonHocIdAsync(monHocId);

            return Ok(ketQua);
        }

        // GET: api/Chuong/1
        [HttpGet("{id}")]
        public async Task<IActionResult> LayTheoId(int id)
        {
            var ketQua = await _service.LayTheoIdAsync(id);

            if (ketQua == null)
                return NotFound(new { thongBao = "Không tìm thấy chương." });

            return Ok(ketQua);
        }

        // POST: api/Chuong
        // Chỉ giáo viên được thêm chương
        [HttpPost]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Them([FromBody] TaoChuongDTO dto)
        {
            int nguoiDungId = LayNguoiDungId();

            if (nguoiDungId <= 0)
                return Unauthorized();

            var ketQua = await _service.ThemAsync(nguoiDungId, dto);

            if (!ketQua.ThanhCong)
                return BadRequest(new { thongBao = ketQua.ThongBao });

            return Ok(new { thongBao = ketQua.ThongBao });
        }

        // PUT: api/Chuong/1
        // Chỉ giáo viên được cập nhật chương
        [HttpPut("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> CapNhat(
            int id,
            [FromBody] CapNhatChuongDTO dto)
        {
            int nguoiDungId = LayNguoiDungId();

            if (nguoiDungId <= 0)
                return Unauthorized();

            var ketQua =
                await _service.CapNhatAsync(nguoiDungId, id, dto);

            if (!ketQua.ThanhCong)
                return BadRequest(new { thongBao = ketQua.ThongBao });

            return Ok(new { thongBao = ketQua.ThongBao });
        }

        // DELETE: api/Chuong/1
        // Chỉ giáo viên được xóa chương
        [HttpDelete("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Xoa(int id)
        {
            int nguoiDungId = LayNguoiDungId();

            if (nguoiDungId <= 0)
                return Unauthorized();

            var ketQua =
                await _service.XoaAsync(nguoiDungId, id);

            if (!ketQua.ThanhCong)
                return BadRequest(new { thongBao = ketQua.ThongBao });

            return Ok(new { thongBao = ketQua.ThongBao });
        }
    }
}
