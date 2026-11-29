using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using QLyDeThi.BLL.Services;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.Controllers
{
    /// <summary>
    /// Xuất file đề thi KÈM GHI LỊCH SỬ, và xem lịch sử xuất. Chỉ Bộ khảo thí.
    ///   GET /api/Dethi/{id}/xuat/{loai}   loai = word | dap-an-word | pdf | dap-an-pdf  (trả file, ghi 1 dòng lịch sử khi xuất thành công)
    ///   GET /api/LichSuXuat               danh sách 500 lần xuất gần nhất
    /// Các API xuất cũ trong DeThiController (xuat-word, ...) vẫn giữ nguyên nhưng không ghi lịch sử; giao diện mới dùng API ở đây.
    /// CẦN: chạy lichsuxuat.sql (tạo bảng). Dùng SQL trực tiếp nên KHÔNG cần sửa DbContext và không cần file Lichsuxuat.cs.
    /// </summary>
    [ApiController]
    [Authorize(Roles = "BoKhaoThi")]
    public class LichSuXuatController : ControllerBase
    {
        private const string DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        private readonly DethiExportService _export;
        private readonly QuanLyCauHoiContext _context;

        public LichSuXuatController(DethiExportService export, QuanLyCauHoiContext context)
        {
            _export = export;
            _context = context;
        }

        [HttpGet("api/Dethi/{id:int}/xuat/{loai}")]
        public async Task<IActionResult> Xuat(int id, string loai)
        {
            if (!int.TryParse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value, out int nguoiDungId))
                return Unauthorized(new { thongBao = "Không xác định được người dùng." });

            const string vaiTro = "BoKhaoThi";
            (bool ThanhCong, string ThongBao, byte[]? DuLieu) kq;
            string tenFile, contentType;
            switch (loai)
            {
                case "word": kq = await _export.XuatWordAsync(id, vaiTro); tenFile = $"DeThi_{id}.docx"; contentType = DOCX; break;
                case "dap-an-word": kq = await _export.XuatDapAnWordAsync(id, vaiTro); tenFile = $"DapAn_{id}.docx"; contentType = DOCX; break;
                case "pdf": kq = await _export.XuatPdfAsync(id, vaiTro); tenFile = $"DeThi_{id}.pdf"; contentType = "application/pdf"; break;
                case "dap-an-pdf": kq = await _export.XuatDapAnPdfAsync(id, vaiTro); tenFile = $"DapAn_{id}.pdf"; contentType = "application/pdf"; break;
                default: return BadRequest(new { thongBao = "Loại file không hợp lệ." });
            }

            if (!kq.ThanhCong)
                return BadRequest(new { thongBao = kq.ThongBao });

            // Ghi lịch sử; lỗi ghi log (ví dụ chưa tạo bảng) không được làm hỏng việc tải file
            try
            {
                await ChayAsync("INSERT INTO lichsuxuat (DeThiId, NguoiDungId, LoaiFile, TenFile, ThoiGian) VALUES (@d, @n, @l, @t, @g)",
                    ("@d", id), ("@n", nguoiDungId), ("@l", loai), ("@t", tenFile), ("@g", DateTime.Now));
            }
            catch (Exception) { }

            return File(kq.DuLieu!, contentType, tenFile);
        }

        [HttpGet("api/LichSuXuat")]
        public async Task<IActionResult> LayLichSu()
        {
            // Lấy tên bảng thật của Dethi / Nguoidung từ EF để không phụ thuộc cách đặt tên
            var bangDeThi = _context.Model.FindEntityType(typeof(Dethi))!.GetTableName();
            var bangNguoiDung = _context.Model.FindEntityType(typeof(Nguoidung))!.GetTableName();
            var sql = $@"SELECT l.Id, l.DeThiId, d.TieuDe, d.MonHocId, l.LoaiFile, l.TenFile, l.NguoiDungId, n.HoTen, l.ThoiGian
                         FROM lichsuxuat l
                         JOIN `{bangDeThi}` d ON d.Id = l.DeThiId
                         JOIN `{bangNguoiDung}` n ON n.Id = l.NguoiDungId
                         ORDER BY l.ThoiGian DESC LIMIT 500";

            var ds = new List<object>();
            var conn = _context.Database.GetDbConnection();
            var daMo = conn.State == System.Data.ConnectionState.Open;
            if (!daMo) await conn.OpenAsync();
            try
            {
                using var cmd = conn.CreateCommand();
                cmd.CommandText = sql;
                using var rd = await cmd.ExecuteReaderAsync();
                while (await rd.ReadAsync())
                    ds.Add(new
                    {
                        id = rd.GetInt32(0),
                        deThiId = rd.GetInt32(1),
                        tieuDe = rd.GetString(2),
                        monHocId = rd.GetInt32(3),
                        loaiFile = rd.GetString(4),
                        tenFile = rd.GetString(5),
                        nguoiXuatId = rd.GetInt32(6),
                        tenNguoiXuat = rd.GetString(7),
                        thoiGian = rd.GetDateTime(8)
                    });
            }
            finally { if (!daMo) await conn.CloseAsync(); }
            return Ok(ds);
        }

        private async Task ChayAsync(string sql, params (string Ten, object Gia)[] tham)
        {
            var conn = _context.Database.GetDbConnection();
            var daMo = conn.State == System.Data.ConnectionState.Open;
            if (!daMo) await conn.OpenAsync();
            try
            {
                using var cmd = conn.CreateCommand();
                cmd.CommandText = sql;
                foreach (var (ten, gia) in tham)
                {
                    var p = cmd.CreateParameter(); p.ParameterName = ten; p.Value = gia; cmd.Parameters.Add(p);
                }
                await cmd.ExecuteNonQueryAsync();
            }
            finally { if (!daMo) await conn.CloseAsync(); }
        }
    }
}
