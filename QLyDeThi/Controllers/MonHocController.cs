
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using QLyDeThi.BLL.Services;
using QLyDeThi.DTO.MonHoc;

namespace QLyDeThi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MonHocController : ControllerBase
    {
        private readonly MonHocService _service;

        public MonHocController(MonHocService service)
        {
            _service = service;
        }

        // GET: api/MonHoc
        // Lấy danh sách môn học
        [HttpGet]
        public async Task<IActionResult> LayDanhSach()
        {
            var ketQua = await _service.LayDanhSachAsync();

            return Ok(ketQua);
        }

        // GET: api/MonHoc/1
        // Lấy thông tin môn học theo ID
        [HttpGet("{id}")]
        public async Task<IActionResult> LayTheoId(int id)
        {
            var ketQua = await _service.LayTheoIdAsync(id);

            if (!ketQua.ThanhCong)
            {
                return NotFound(new
                {
                    ThongBao = ketQua.ThongBao
                });
            }

            return Ok(ketQua.DuLieu);
        }

        // POST: api/MonHoc
        // Thêm môn học - Chỉ quản trị viên
        [HttpPost]
        [Authorize(Roles = "QuanTriVien")]
        public async Task<IActionResult> Them([FromBody] TaoMonHocDTO dto)
        {
            var ketQua = await _service.ThemAsync(dto);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    ThongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                ThongBao = ketQua.ThongBao
            });
        }

        // PUT: api/MonHoc/1
        // Cập nhật môn học - Chỉ quản trị viên
        [HttpPut("{id}")]
        [Authorize(Roles = "QuanTriVien")]
        public async Task<IActionResult> CapNhat(
            int id, [FromBody] CapNhatMonHocDTO dto)
        {
            var ketQua = await _service.CapNhatAsync(id, dto);

            if (!ketQua.ThanhCong)
            {
                if (ketQua.ThongBao == "Không tìm thấy môn học.")
                {
                    return NotFound(new
                    {
                        ThongBao = ketQua.ThongBao
                    });
                }

                return BadRequest(new
                {
                    ThongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                ThongBao = ketQua.ThongBao
            });
        }

        // PATCH: api/MonHoc/1/ngung-hoat-dong
        // Ngừng hoạt động môn học - Chỉ quản trị viên
        [HttpPatch("{id}/ngung-hoat-dong")]
        [Authorize(Roles = "QuanTriVien")]
        public async Task<IActionResult> NgungHoatDong(int id)
        {
            var ketQua = await _service.NgungHoatDongAsync(id);

            if (!ketQua.ThanhCong)
            {
                if (ketQua.ThongBao == "Không tìm thấy môn học.")
                {
                    return NotFound(new
                    {
                        ThongBao = ketQua.ThongBao
                    });
                }

                return BadRequest(new
                {
                    ThongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                ThongBao = ketQua.ThongBao
            });
        }

        // PATCH: api/MonHoc/1/mo-hoat-dong
        // Mở hoạt động môn học - Chỉ quản trị viên
        [HttpPatch("{id}/mo-hoat-dong")]
        [Authorize(Roles = "QuanTriVien")]
        public async Task<IActionResult> MoHoatDong(int id)
        {
            var ketQua = await _service.MoHoatDongAsync(id);

            if (!ketQua.ThanhCong)
            {
                if (ketQua.ThongBao == "Không tìm thấy môn học.")
                {
                    return NotFound(new
                    {
                        ThongBao = ketQua.ThongBao
                    });
                }

                return BadRequest(new
                {
                    ThongBao = ketQua.ThongBao
                });
            }

            return Ok(new
            {
                ThongBao = ketQua.ThongBao
            });
        }

    }
}
