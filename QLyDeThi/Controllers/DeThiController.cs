
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.Dethi;

namespace QLyDeThi.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DethiController : ControllerBase
    {
        private readonly DethiService _service;

        public DethiController(DethiService service)
        {
            _service = service;
        }
        private int? LayNguoiDungId()
        {
            var claim = User.FindFirst(
                System.Security.Claims.ClaimTypes.NameIdentifier
            ) ?? User.FindFirst("sub");

            if (claim == null)
                return null;

            if (int.TryParse(claim.Value, out int id))
                return id;

            return null;
        }
        // GET: api/Dethi
        [HttpGet]
        public async Task<IActionResult> LayDanhSach()
        {
            var danhSach = await _service.LayDanhSachAsync();

            return Ok(danhSach);
        }

        // GET: api/Dethi/5
        [HttpGet("{id}")]
        public async Task<IActionResult> LayTheoId(int id)
        {
            var ketQua = await _service.LayTheoIdAsync(id);

            if (!ketQua.ThanhCong)
            {
                return NotFound(ketQua.ThongBao);
            }

            return Ok(ketQua.DuLieu);
        }

        // GET: api/Dethi/monhoc/1
        [HttpGet("monhoc/{id}")]
        public async Task<IActionResult> LayTheoMonHoc(int id)
        {
            var danhSach =
                await _service.LayTheoMonHocIdAsync(id);

            return Ok(danhSach);
        }

        // GET: api/Dethi/nguoi-tao/1
        [HttpGet("nguoi-tao/{id}")]
        public async Task<IActionResult> LayTheoNguoiTao(int id)
        {
            var danhSach =
                await _service.LayTheoNguoiTaoIdAsync(id);

            return Ok(danhSach);
        }

        // GET: api/Dethi/trang-thai/ChoDuyet
        [HttpGet("trang-thai/{trangThai}")]
        public async Task<IActionResult> LayTheoTrangThai(
            string trangThai)
        {
            var danhSach =
                await _service.LayTheoTrangThaiAsync(trangThai);

            return Ok(danhSach);
        }

        // POST: api/Dethi
        [HttpPost]
        public async Task<IActionResult> Them(
            [FromBody] TaoDethiDTO dto)
        {
            var nguoiTaoId = LayNguoiDungId();

            if (nguoiTaoId == null)
            {
                return Unauthorized(
                    "Không xác định được người dùng đăng nhập.");
            }

            var ketQua = await _service.ThemAsync(
                dto, nguoiTaoId.Value);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(ketQua.ThongBao);
            }

            return Ok(ketQua.ThongBao);
        }

        // POST: api/Dethi/thu-cong
        [HttpPost("thu-cong")]
        public async Task<IActionResult> ThemThuCong(
            [FromBody] TaoDethiThuCongDTO dto)
        {
            var nguoiTaoId = LayNguoiDungId();

            if (nguoiTaoId == null)
                return Unauthorized("Không xác định được người dùng đăng nhập.");

            var ketQua = await _service.ThemThuCongAsync(
                dto, nguoiTaoId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }
        // PUT: api/Dethi/5
        [HttpPut("{id}")]
        public async Task<IActionResult> CapNhat(
            int id,
            [FromBody] CapNhatDethiDTO dto)
        {
            var ketQua =
                await _service.CapNhatAsync(id, dto);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(ketQua.ThongBao);
            }

            return Ok(ketQua.ThongBao);
        }

        // DELETE: api/Dethi/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Xoa(int id)
        {
            var ketQua = await _service.XoaAsync(id);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(ketQua.ThongBao);
            }

            return Ok(ketQua.ThongBao);
        }
    }
}
