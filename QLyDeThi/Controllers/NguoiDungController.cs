using Microsoft.AspNetCore.Mvc;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.NguoiDung;

namespace QLyDeThi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class NguoiDungController : ControllerBase
    {
        private readonly NguoiDungService _service;

        public NguoiDungController(NguoiDungService service)
        {
            _service = service;
        }

        // GET: api/NguoiDung
        [HttpGet]
        public async Task<IActionResult> LayDanhSach()
        {
            var danhSach = await _service.LayDanhSachAsync();

            return Ok(danhSach);
        }

        // GET: api/NguoiDung/1
        [HttpGet("{id}")]
        public async Task<IActionResult> LayTheoId(int id)
        {
            var nguoiDung = await _service.LayTheoIdAsync(id);

            if (nguoiDung == null)
            {
                return NotFound(new
                {
                    thanhCong = false,
                    thongBao = "Không tìm thấy người dùng!"
                });
            }

            return Ok(new
            {
                thanhCong = true,
                duLieu = nguoiDung
            });
        }

        // POST: api/NguoiDung
        [HttpPost]
        public async Task<IActionResult> Them([FromBody] TaoNguoiDungDTO dto)
        {
            var ketQua = await _service.ThemAsync(dto);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thanhCong = false,
                    thongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                thanhCong = true,
                thongBao = ketQua.ThongBao
            });
        }

        // PUT: api/NguoiDung/1
        [HttpPut("{id}")]
        public async Task<IActionResult> CapNhat(
            int id,
            [FromBody] CapNhatNguoiDungDTO dto)
        {
            var ketQua = await _service.CapNhatAsync(id, dto);

            // Không tìm thấy người dùng
            if (ketQua.KhongTimThay)
            {
                return NotFound(new
                {
                    thanhCong = false,
                    thongBao = ketQua.ThongBao
                });
            }

            // Cập nhật thất bại do dữ liệu không hợp lệ
            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thanhCong = false,
                    thongBao = ketQua.ThongBao
                });
            }

            // Cập nhật thành công
            return Ok(new
            {
                thanhCong = true,
                thongBao = ketQua.ThongBao
            });
        }
    }
}
