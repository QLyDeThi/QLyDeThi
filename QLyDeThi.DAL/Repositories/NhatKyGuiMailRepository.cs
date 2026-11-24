
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class NhatKyGuiMailRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public NhatKyGuiMailRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy toàn bộ nhật ký gửi mail
        public async Task<List<Nhatkyguimail>> LayTatCaAsync()
        {
            return await _context.Nhatkyguimails
                .Include(x => x.NguoiDung)
                .OrderByDescending(x => x.ThoiGianGui)
                .ToListAsync();
        }

        // Lấy nhật ký theo Id
        public async Task<Nhatkyguimail?> LayTheoIdAsync(int id)
        {
            return await _context.Nhatkyguimails
                .Include(x => x.NguoiDung)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // Lấy nhật ký theo người dùng
        public async Task<List<Nhatkyguimail>> LayTheoNguoiDungIdAsync(
            int nguoiDungId)
        {
            return await _context.Nhatkyguimails
                .Where(x => x.NguoiDungId == nguoiDungId)
                .OrderByDescending(x => x.ThoiGianGui)
                .ToListAsync();
        }

        // Lấy nhật ký theo trạng thái gửi mail
        public async Task<List<Nhatkyguimail>> LayTheoTrangThaiAsync(
            bool thanhCong)
        {
            return await _context.Nhatkyguimails
                .Where(x => x.ThanhCong == thanhCong)
                .OrderByDescending(x => x.ThoiGianGui)
                .ToListAsync();
        }

        // Thêm nhật ký gửi mail
        public async Task ThemAsync(Nhatkyguimail nhatKy)
        {
            await _context.Nhatkyguimails.AddAsync(nhatKy);
            await _context.SaveChangesAsync();
        }
    }
}
