
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class MonHocRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public MonHocRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy danh sách môn học
        public async Task<List<Monhoc>> LayDanhSachAsync()
        {
            return await _context.Monhocs
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy môn học theo ID
        public async Task<Monhoc?> LayTheoIdAsync(int id)
        {
            return await _context.Monhocs
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // Kiểm tra mã môn học đã tồn tại
        public async Task<bool> KiemTraMaMonAsync(string maMon)
        {
            return await _context.Monhocs
                .AnyAsync(x => x.MaMon == maMon);
        }

        // Kiểm tra tên môn học đã tồn tại
        public async Task<bool> KiemTraTenMonAsync(string tenMon)
        {
            return await _context.Monhocs
                .AnyAsync(x => x.TenMon == tenMon);
        }

        // Kiểm tra mã môn học đã tồn tại khi cập nhật
        public async Task<bool> KiemTraMaMonAsync(
            string maMon, int id)
        {
            return await _context.Monhocs
                .AnyAsync(x => x.MaMon == maMon && x.Id != id);
        }

        // Kiểm tra tên môn học đã tồn tại khi cập nhật
        public async Task<bool> KiemTraTenMonAsync(
            string tenMon, int id)
        {
            return await _context.Monhocs
                .AnyAsync(x => x.TenMon == tenMon && x.Id != id);
        }

        // Thêm môn học
        public async Task ThemAsync(Monhoc monHoc)
        {
            await _context.Monhocs.AddAsync(monHoc);
            await _context.SaveChangesAsync();
        }

        // Cập nhật môn học
        public async Task CapNhatAsync(Monhoc monHoc)
        {
            _context.Monhocs.Update(monHoc);
            await _context.SaveChangesAsync();
        }
    }
}
