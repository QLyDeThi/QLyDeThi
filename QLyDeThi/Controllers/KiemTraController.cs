
using Microsoft.AspNetCore.Mvc;
using QLyDeThi.BLL.Services;

namespace QLyDeThi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class KiemTraController : ControllerBase
    {
        private readonly KiemTraService _service;

        public KiemTraController(KiemTraService service)
        {
            _service = service;
        }

        [HttpGet("ket-noi")]
        public async Task<IActionResult> KiemTraKetNoi()
        {
            bool ketNoiThanhCong =
                await _service.KiemTraKetNoiAsync();

            if (ketNoiThanhCong)
            {
                return Ok(new
                {
                    thanhCong = true,
                    thongBao = "Kết nối MySQL thành công!"
                });
            }

            return StatusCode(503, new
            {
                thanhCong = false,
                thongBao = "Không thể kết nối MySQL!"
            });
        }
    }
}
