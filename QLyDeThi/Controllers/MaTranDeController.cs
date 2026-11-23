
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.MaTranDe;
using System.Security.Claims;

namespace QLyDeThi.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MaTranDeController : ControllerBase
    {
        private readonly MaTranDeService _service;

        public MaTranDeController(MaTranDeService service)
        {
            _service = service;
        }

        private int? LayNguoiDungId()
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)
                ?? User.FindFirst("sub");

            if (claim == null)
                return null;

            if (int.TryParse(claim.Value, out int id))
                return id;

            return null;
        }

        // GET: api/MaTranDe/de-thi/1
        // Giáo viên, Trưởng bộ môn, Bộ khảo thí được xem
        [HttpGet("de-thi/{deThiId}")]
        [Authorize(Roles = "GiaoVien,TruongBoMon,BoKhaoThi")]
        public async Task<IActionResult> LayTheoDeThiId(int deThiId)
        {
            var danhSach = await _service.LayTheoDeThiIdAsync(deThiId);
            return Ok(danhSach);
        }

        // GET: api/MaTranDe/{deThiId}/{chuongId}/{loaiCauHoi}/{doKho}
        [HttpGet("{deThiId}/{chuongId}/{loaiCauHoi}/{doKho}")]
        [Authorize(Roles = "GiaoVien,TruongBoMon,BoKhaoThi")]
        public async Task<IActionResult> LayTheoKhoaChinh(
            int deThiId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho)
        {
            var maTran = await _service.LayTheoKhoaChinhAsync(
                deThiId, chuongId, loaiCauHoi, doKho);

            if (maTran == null)
                return NotFound("Dòng ma trận không tồn tại.");

            return Ok(maTran);
        }

        // POST: api/MaTranDe
        // Chỉ giáo viên tạo đề mới được thêm ma trận
        [HttpPost]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Them(
            [FromBody] TaoMaTranDeDTO dto)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.ThemAsync(dto, nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // PUT: api/MaTranDe/{deThiId}/{chuongId}/{loaiCauHoi}/{doKho}
        [HttpPut("{deThiId}/{chuongId}/{loaiCauHoi}/{doKho}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> CapNhat(
            int deThiId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho,
            [FromBody] CapNhatMaTranDeDTO dto)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.CapNhatAsync(
                deThiId, chuongId, loaiCauHoi, doKho,
                dto, nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // DELETE: api/MaTranDe/{deThiId}/{chuongId}/{loaiCauHoi}/{doKho}
        [HttpDelete("{deThiId}/{chuongId}/{loaiCauHoi}/{doKho}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Xoa(
            int deThiId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.XoaAsync(
                deThiId, chuongId, loaiCauHoi, doKho,
                nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }
    }
}
