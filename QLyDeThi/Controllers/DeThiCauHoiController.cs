using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using QLyDeThi.BLL.Services;
using QLyDeThi.DAL.Data;

namespace QLyDeThi.Controllers
{
    /// <summary>
    /// GET /api/Dethi/{id}/cau-hoi : xem các câu hỏi (kèm đáp án) nằm trong một đề thi.
    /// Dùng lại DethiService.LayTheoIdAsync để kiểm tra quyền xem đề:
    ///   GiaoVien -> đề do mình tạo | TruongBoMon -> đề thuộc môn mình phụ trách | BoKhaoThi -> mọi đề
    /// Đặt controller riêng để không phải sửa DeThiController có sẵn.
    /// </summary>
    [ApiController]
    [Route("api/Dethi/{id:int}/cau-hoi")]
    [Authorize(Roles = "GiaoVien,TruongBoMon,BoKhaoThi")]
    public class DeThiCauHoiController : ControllerBase
    {
        private readonly DethiService _deThiService;
        private readonly QuanLyCauHoiContext _context;

        public DeThiCauHoiController(DethiService deThiService, QuanLyCauHoiContext context)
        {
            _deThiService = deThiService;
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> LayCauHoiCuaDe(int id)
        {
            var nguoiDungIdText = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            var vaiTro = User.FindFirst(ClaimTypes.Role)?.Value ?? "";

            if (!int.TryParse(nguoiDungIdText, out int nguoiDungId) || nguoiDungId <= 0)
                return Unauthorized(new { thongBao = "Không xác định được người dùng." });

            // Kiểm tra quyền xem đề (trả lỗi giống DeThiController.LayTheoId)
            var deThi = await _deThiService.LayTheoIdAsync(id, nguoiDungId, vaiTro);
            if (!deThi.ThanhCong)
                return deThi.ThongBao == "Không tìm thấy đề thi."
                    ? NotFound(new { thongBao = deThi.ThongBao })
                    : Forbid();

            var danhSach = await _context.Cauhoidethis
                .Where(x => x.DeThiId == id)
                .OrderBy(x => x.ThuTu)
                .Select(x => new
                {
                    cauHoiId = x.CauHoiId,
                    thuTu = x.ThuTu,
                    diem = x.Diem,
                    chuongId = x.CauHoi.ChuongId,
                    tenChuong = x.CauHoi.Chuong.TenChuong,
                    loaiCauHoi = x.CauHoi.LoaiCauHoi,
                    doKho = x.CauHoi.DoKho,
                    noiDung = x.CauHoi.NoiDung,
                    dapAnMau = x.CauHoi.DapAnMau,
                    dapAn = x.CauHoi.Dapans
                        .OrderBy(d => d.Id)
                        .Select(d => new { id = d.Id, noiDung = d.NoiDung, laDapAnDung = d.LaDapAnDung, diem = d.Diem })
                        .ToList()
                })
                .AsNoTracking()
                .ToListAsync();

            return Ok(danhSach);
        }
    }
}