
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.PhanCongMonHoc;

namespace QLyDeThi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "QuanTriVien")]
    public class PhanCongMonHocController : ControllerBase
    {
        private readonly PhanCongMonHocService _service;

        public PhanCongMonHocController(
            PhanCongMonHocService service)
        {
            _service = service;
        }

        // GET: api/PhanCongMonHoc
        // Lấy toàn bộ danh sách phân công
        [HttpGet]
        public async Task<IActionResult> LayDanhSach()
        {
            var ketQua = await _service.LayDanhSachAsync();

            return Ok(ketQua);
        }

        // GET: api/PhanCongMonHoc/nguoi-dung/5
        // Lấy danh sách môn học của một người dùng
        [HttpGet("nguoi-dung/{nguoiDungId}")]
        public async Task<IActionResult> LayTheoNguoiDung(int nguoiDungId)
        {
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

        // POST: api/PhanCongMonHoc
        // Thêm phân công môn học
        [HttpPost]
        public async Task<IActionResult> Them(
            [FromBody] TaoPhanCongMonHocDTO dto)
        {
            var ketQua = await _service.ThemAsync(dto);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                thongBao = ketQua.ThongBao
            });
        }

        // DELETE: api/PhanCongMonHoc/5/1
        // Hủy phân công môn học
        [HttpDelete("{nguoiDungId}/{monHocId}")]
        public async Task<IActionResult> HuyPhanCong(
            int nguoiDungId,
            int monHocId)
        {
            var ketQua =
                await _service.HuyPhanCongAsync(nguoiDungId, monHocId);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                thongBao = ketQua.ThongBao
            });
        }
    }
}
