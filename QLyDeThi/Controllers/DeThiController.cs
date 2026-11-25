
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
        private readonly DethiExportService _exportService;

        public DethiController(
            DethiService service,
            DethiExportService exportService)
        {
            _service = service;
            _exportService = exportService;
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
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
                return Forbid();

            var ketQua = await _service.LayDanhSachAsync(
                nguoiDungId.Value,
                claimVaiTro.Value);

            if (!ketQua.ThanhCong)
                return Forbid();

            return Ok(ketQua.DuLieu);
        }

        // GET: api/Dethi/5
        [HttpGet("{id}")]
        public async Task<IActionResult> LayTheoId(int id)
        {
            // Lấy ID người dùng đang đăng nhập
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
            {
                return Unauthorized(
                    "Không xác định được người dùng.");
            }

            // Lấy vai trò từ JWT
            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
            {
                return Forbid();
            }

            // Gọi Service kiểm tra quyền
            var ketQua = await _service.LayTheoIdAsync(
                id,
                nguoiDungId.Value,
                claimVaiTro.Value);

            if (!ketQua.ThanhCong)
            {
                if (ketQua.ThongBao == "Không tìm thấy đề thi.")
                {
                    return NotFound(ketQua.ThongBao);
                }

                return Forbid();
            }

            return Ok(ketQua.DuLieu);
        }

        // GET: api/Dethi/monhoc/1
        [HttpGet("monhoc/{id}")]
        public async Task<IActionResult> LayTheoMonHoc(int id)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
            {
                return Unauthorized(
                    "Không xác định được người dùng.");
            }

            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
            {
                return Forbid();
            }

            var ketQua = await _service.LayTheoMonHocIdAsync(
                id,
                nguoiDungId.Value,
                claimVaiTro.Value);

            if (!ketQua.ThanhCong)
            {
                return Forbid();
            }

            return Ok(ketQua.DuLieu);
        }

        // GET: api/Dethi/nguoi-tao/1
        [HttpGet("nguoi-tao/{id}")]
        public async Task<IActionResult> LayTheoNguoiTao(int id)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
            {
                return Unauthorized(
                    "Không xác định được người dùng.");
            }

            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
            {
                return Forbid();
            }

            var ketQua = await _service.LayTheoNguoiTaoIdAsync(
                id,
                nguoiDungId.Value,
                claimVaiTro.Value);

            if (!ketQua.ThanhCong)
            {
                return Forbid();
            }

            return Ok(ketQua.DuLieu);
        }

        // GET: api/Dethi/trang-thai/ChoDuyet
        [HttpGet("trang-thai/{trangThai}")]
        public async Task<IActionResult> LayTheoTrangThai(
            string trangThai)
        {
            // Lấy ID người dùng đăng nhập
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
            {
                return Unauthorized(
                    "Không xác định được người dùng.");
            }

            // Lấy vai trò từ JWT
            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
            {
                return Forbid();
            }

            // Gọi Service kiểm tra quyền
            var ketQua = await _service.LayTheoTrangThaiAsync(
                trangThai,
                nguoiDungId.Value,
                claimVaiTro.Value);

            if (!ketQua.ThanhCong)
            {
                if (ketQua.ThongBao.StartsWith("Trạng thái không hợp lệ"))
                {
                    return BadRequest(ketQua.ThongBao);
                }

                return Forbid();
            }

            return Ok(ketQua.DuLieu);
        }

        // POST: api/Dethi
        [HttpPost]
        [Authorize(Roles = "GiaoVien")]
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
        [Authorize(Roles = "GiaoVien")]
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

        [HttpPut("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> CapNhat(
            int id,
            [FromBody] CapNhatDethiDTO dto)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.CapNhatAsync(
                id, dto, nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // PUT: api/Dethi/5/cau-hoi
        // Giáo viên cập nhật danh sách câu hỏi của đề thi thủ công
        [HttpPut("{id}/cau-hoi")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> CapNhatDanhSachCauHoi(
            int id,
            [FromBody] CapNhatDanhSachCauHoiDethiDTO dto)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.CapNhatDanhSachCauHoiAsync(
                id,
                dto,
                nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> Xoa(int id)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.XoaAsync(
                id, nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // POST: api/Dethi/{deThiId}/sinh-tu-dong
        [HttpPost("{deThiId}/sinh-tu-dong")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> SinhDeTuDong(int deThiId)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
            {
                return Unauthorized("Không xác định được người dùng.");
            }

            var ketQua = await _service.SinhDeTuDongAsync(
                deThiId,
                nguoiDungId.Value);

            if (!ketQua.ThanhCong)
            {
                return BadRequest(ketQua.ThongBao);
            }

            return Ok(ketQua.ThongBao);
        }

        // POST: api/Dethi/5/gui-duyet
        // Giáo viên gửi đề thi để duyệt
        [HttpPost("{id}/gui-duyet")]
        [Authorize(Roles = "GiaoVien")]
        public async Task<IActionResult> GuiDuyet(int id)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var ketQua = await _service.GuiDuyetAsync(
                id,
                nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // GET: api/Dethi/cho-duyet
        // Trưởng bộ môn lấy danh sách đề thi chờ duyệt
        [HttpGet("cho-duyet")]
        [Authorize(Roles = "TruongBoMon")]
        public async Task<IActionResult> LayDanhSachChoDuyet()
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
                return Forbid();

            var ketQua = await _service.LayDanhSachChoDuyetAsync(
                claimVaiTro.Value,
                nguoiDungId.Value);

            if (!ketQua.ThanhCong)
                return Forbid();

            return Ok(ketQua.DuLieu);
        }

        // Trưởng bộ môn duyệt đề thi
        [HttpPost("{id}/duyet")]
        [Authorize(Roles = "TruongBoMon")]
        public async Task<IActionResult> Duyet(int id)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
                return Forbid();

            var ketQua = await _service.DuyetAsync(
                id,
                nguoiDungId.Value,
                claimVaiTro.Value);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // Trưởng bộ môn từ chối đề thi
        [HttpPost("{id}/tu-choi")]
        [Authorize(Roles = "TruongBoMon")]
        public async Task<IActionResult> TuChoi(
            int id,
            [FromBody] string lyDoTuChoi)
        {
            var nguoiDungId = LayNguoiDungId();

            if (nguoiDungId == null)
                return Unauthorized("Không xác định được người dùng.");

            var claimVaiTro = User.FindFirst(
                System.Security.Claims.ClaimTypes.Role
            ) ?? User.FindFirst("role");

            if (claimVaiTro == null)
                return Forbid();

            var ketQua = await _service.TuChoiAsync(
                id,
                nguoiDungId.Value,
                claimVaiTro.Value,
                lyDoTuChoi);

            if (!ketQua.ThanhCong)
                return BadRequest(ketQua.ThongBao);

            return Ok(ketQua.ThongBao);
        }

        // Xuất đề thi ra file Word
        [HttpGet("{id}/xuat-word")]
        [Authorize(Roles = "BoKhaoThi")]
        public async Task<IActionResult> XuatWord(int id)
        {
            var ketQua = await _exportService.XuatWordAsync(
                id,
                "BoKhaoThi");

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thongBao = ketQua.ThongBao
                });
            }

            var tenFile = $"DeThi_{id}.docx";

            return File(
                ketQua.DuLieu!,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                tenFile);
        }

        // Xuất đáp án đề thi ra file Word
        [HttpGet("{id}/xuat-dap-an-word")]
        [Authorize(Roles = "BoKhaoThi")]
        public async Task<IActionResult> XuatDapAnWord(int id)
        {
            var ketQua = await _exportService.XuatDapAnWordAsync(
                id,
                "BoKhaoThi");

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thongBao = ketQua.ThongBao
                });
            }

            return File(
                ketQua.DuLieu!,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                $"DapAn_DeThi_{id}.docx");
        }

        // Xuất đề thi ra file PDF
        [HttpGet("{id}/xuat-pdf")]
        [Authorize(Roles = "BoKhaoThi")]
        public async Task<IActionResult> XuatPdf(int id)
        {
            var ketQua = await _exportService.XuatPdfAsync(
                id,
                "BoKhaoThi");

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thongBao = ketQua.ThongBao
                });
            }

            var tenFile = $"DeThi_{id}.pdf";

            return File(
                ketQua.DuLieu!,
                "application/pdf",
                tenFile);
        }

        // Xuất đáp án đề thi ra file PDF
        [HttpGet("{id}/xuat-dap-an-pdf")]
        [Authorize(Roles = "BoKhaoThi")]
        public async Task<IActionResult> XuatDapAnPdf(int id)
        {
            var ketQua = await _exportService.XuatDapAnPdfAsync(
                id,
                "BoKhaoThi");

            if (!ketQua.ThanhCong)
            {
                return BadRequest(new
                {
                    thongBao = ketQua.ThongBao
                });
            }

            return File(
                ketQua.DuLieu!,
                "application/pdf",
                $"DapAn_DeThi_{id}.pdf");
        }

    }
}
