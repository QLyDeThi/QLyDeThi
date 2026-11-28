using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QLyDeThi.BLL.Services;

namespace QLyDeThi.Controllers
{
    // Giáo viên và Trưởng bộ môn xem các môn học được phân công cho CHÍNH MÌNH.
    //
    // Vì sao là controller riêng:
    // PhanCongMonHocController có [Authorize(Roles = "QuanTriVien")] ở cấp lớp.
    // Nếu thêm action vào đó, điều kiện vai trò của lớp và của action sẽ cộng lại
    // nên Giáo viên / Trưởng bộ môn không bao giờ gọi được. Tách riêng thì
    // controller quản trị cũ giữ nguyên, không phải sửa dòng nào.
    [ApiController]
    [Route("api/PhanCongMonHoc/cua-toi")]
    [Authorize(Roles = "GiaoVien,TruongBoMon")]
    public class PhanCongCuaToiController : ControllerBase
    {
        private readonly PhanCongMonHocService _service;

        public PhanCongCuaToiController(PhanCongMonHocService service)
        {
            _service = service;
        }

        // GET: api/PhanCongMonHoc/cua-toi
        // Trả về danh sách PhanCongMonHocDTO của người đang đăng nhập
        [HttpGet]
        public async Task<IActionResult> LayCuaToi()
        {
            var idClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (!int.TryParse(idClaim, out int nguoiDungId))
            {
                return Unauthorized(new
                {
                    thongBao = "Phiên đăng nhập không hợp lệ!"
                });
            }

            // Dùng lại hàm có sẵn trong PhanCongMonHocService
            var ketQua =
                await _service.LayTheoNguoiDungIdAsync(nguoiDungId);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thongBao = ketQua.ThongBao
                });
            }

            return Ok(ketQua.DuLieu);
        }
    }
}