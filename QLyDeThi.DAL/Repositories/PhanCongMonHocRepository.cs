
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class PhanCongMonHocRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public PhanCongMonHocRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy toàn bộ danh sách phân công
        public async Task<List<Nguoidung>> LayDanhSachAsync()
        {
            return await _context.Nguoidungs
                .Include(x => x.MonHocs)
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy người dùng kèm các môn học được phân công
        public async Task<Nguoidung?> LayTheoNguoiDungIdAsync(int nguoiDungId)
        {
            return await _context.Nguoidungs
                .Include(x => x.MonHocs)
                .FirstOrDefaultAsync(x => x.Id == nguoiDungId);
        }

        // Kiểm tra người dùng có tồn tại không
        public async Task<bool> KiemTraNguoiDungAsync(int nguoiDungId)
        {
            return await _context.Nguoidungs
                .AnyAsync(x => x.Id == nguoiDungId);
        }

        // Kiểm tra môn học có tồn tại không
        public async Task<bool> KiemTraMonHocAsync(int monHocId)
        {
            return await _context.Monhocs
                .AnyAsync(x => x.Id == monHocId);
        }

        // Kiểm tra phân công đã tồn tại chưa
        public async Task<bool> KiemTraPhanCongAsync(
            int nguoiDungId, int monHocId)
        {
            return await _context.Nguoidungs
                .AnyAsync(x =>
                    x.Id == nguoiDungId &&
                    x.MonHocs.Any(m => m.Id == monHocId));
        }

        // Thêm phân công
        public async Task ThemAsync(int nguoiDungId, int monHocId)
        {
            var nguoiDung = await _context.Nguoidungs
                .Include(x => x.MonHocs)
                .FirstAsync(x => x.Id == nguoiDungId);

            var monHoc = await _context.Monhocs
                .FirstAsync(x => x.Id == monHocId);

            nguoiDung.MonHocs.Add(monHoc);

            await _context.SaveChangesAsync();
        }

        // Hủy phân công
        public async Task HuyPhanCongAsync(
            int nguoiDungId, int monHocId)
        {
            var nguoiDung = await _context.Nguoidungs
                .Include(x => x.MonHocs)
                .FirstAsync(x => x.Id == nguoiDungId);

            var monHoc = nguoiDung.MonHocs
                .First(x => x.Id == monHocId);

            nguoiDung.MonHocs.Remove(monHoc);

            await _context.SaveChangesAsync();
        }
    }
}
