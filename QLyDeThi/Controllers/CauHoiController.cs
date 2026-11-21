
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.CauHoi;

namespace QLyDeThi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CauHoiController : ControllerBase
    {
        private readonly CauHoiService _service;

        public CauHoiController(CauHoiService service)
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

        // Lấy vai trò người dùng từ JWT
        private string LayVaiTro()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value ?? "";
        }

        // GET: api/CauHoi
        [HttpGet]
        public async Task<IActionResult> LayDanhSach()
        {
            int nguoiDungId = LayNguoiDungId();
            string vaiTro = LayVaiTro();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var danhSach = await _service.LayDanhSachAsync(
                nguoiDungId, vaiTro);

            return Ok(danhSach);
        }

        // GET: api/CauHoi/5
        [HttpGet("{id}")]
        public async Task<IActionResult> LayTheoId(int id)
        {
            if (id <= 0)
                return BadRequest("ID câu hỏi không hợp lệ.");

            int nguoiDungId = LayNguoiDungId();
            string vaiTro = LayVaiTro();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var cauHoi = await _service.LayTheoIdAsync(
                id, nguoiDungId, vaiTro);

            if (cauHoi == null)
                return NotFound("Không tìm thấy câu hỏi hoặc bạn không có quyền xem.");

            return Ok(cauHoi);
        }

        // POST: api/CauHoi
        [HttpPost]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Them(
            [FromBody] TaoCauHoiDTO dto)
        {
            int nguoiDungId = LayNguoiDungId();
            string vaiTro = LayVaiTro();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.ThemAsync(
                nguoiDungId, vaiTro, dto);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // PUT: api/CauHoi/5
        [HttpPut("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> CapNhat(
            int id, [FromBody] CapNhatCauHoiDTO dto)
        {
            if (id <= 0)
                return BadRequest("ID câu hỏi không hợp lệ.");

            int nguoiDungId = LayNguoiDungId();
            string vaiTro = LayVaiTro();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.CapNhatAsync(
                nguoiDungId, vaiTro, id, dto);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // DELETE: api/CauHoi/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Xoa(int id)
        {
            if (id <= 0)
                return BadRequest("ID câu hỏi không hợp lệ.");

            int nguoiDungId = LayNguoiDungId();
            string vaiTro = LayVaiTro();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.XoaAsync(
                nguoiDungId, vaiTro, id);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }
    }
}
