
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.DapAn;

namespace QLyDeThi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DapAnController : ControllerBase
    {
        private readonly DapAnService _service;
        private readonly CauHoiService _cauHoiService;

        public DapAnController(
            DapAnService service,
            CauHoiService cauHoiService)
        {
            _service = service;
            _cauHoiService = cauHoiService;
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

        // GET: api/DapAn/cau-hoi/5
        // Xem danh sách đáp án của một câu hỏi
        [HttpGet("cau-hoi/{cauHoiId}")]
        [Authorize(Roles = "BoKhaoThi,TruongBoMon,GiaoVien")]
        public async Task<IActionResult> LayTheoCauHoiId(int cauHoiId)
        {
            if (cauHoiId <= 0)
                return BadRequest("ID câu hỏi không hợp lệ.");

            int nguoiDungId = LayNguoiDungId();
            string vaiTro = LayVaiTro();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            // Kiểm tra người dùng có quyền xem câu hỏi không
            var cauHoi = await _cauHoiService.LayTheoIdAsync(
                cauHoiId, nguoiDungId, vaiTro);

            if (cauHoi == null)
                return NotFound(
                    "Không tìm thấy câu hỏi hoặc bạn không có quyền xem.");

            var danhSach = await _service.LayTheoCauHoiIdAsync(cauHoiId);

            return Ok(danhSach);
        }

        // GET: api/DapAn/5
        // Xem chi tiết một đáp án
        [HttpGet("{id}")]
        [Authorize(Roles = "BoKhaoThi,TruongBoMon,GiaoVien")]
        public async Task<IActionResult> LayTheoId(int id)
        {
            if (id <= 0)
                return BadRequest("ID đáp án không hợp lệ.");

            int nguoiDungId = LayNguoiDungId();
            string vaiTro = LayVaiTro();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var dapAn = await _service.LayTheoIdAsync(id);

            if (dapAn == null)
                return NotFound("Không tìm thấy đáp án.");

            // Kiểm tra quyền xem câu hỏi chứa đáp án
            var cauHoi = await _cauHoiService.LayTheoIdAsync(
                dapAn.CauHoiId, nguoiDungId, vaiTro);

            if (cauHoi == null)
                return NotFound(
                    "Không tìm thấy đáp án hoặc bạn không có quyền xem.");

            return Ok(dapAn);
        }

        // POST: api/DapAn
        // Chỉ giáo viên được thêm đáp án
        [HttpPost]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Them(
            [FromBody] TaoDapAnDTO dto)
        {
            int nguoiDungId = LayNguoiDungId();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.ThemAsync(dto, nguoiDungId);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // PUT: api/DapAn/5
        // Chỉ giáo viên tạo câu hỏi mới được sửa đáp án
        [HttpPut("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> CapNhat(
            int id,
            [FromBody] CapNhatDapAnDTO dto)
        {
            if (id <= 0)
                return BadRequest("ID đáp án không hợp lệ.");

            int nguoiDungId = LayNguoiDungId();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.CapNhatAsync(
                id, dto, nguoiDungId);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // DELETE: api/DapAn/5
        // Chỉ giáo viên tạo câu hỏi mới được xóa đáp án
        [HttpDelete("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Xoa(int id)
        {
            if (id <= 0)
                return BadRequest("ID đáp án không hợp lệ.");

            int nguoiDungId = LayNguoiDungId();

            if (nguoiDungId <= 0)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.XoaAsync(id, nguoiDungId);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }
    }
}
