
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class ChuongRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public ChuongRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy toàn bộ danh sách chương
        public async Task<List<Chuong>> LayDanhSachAsync()
        {
            return await _context.Chuongs
                .Include(x => x.MonHoc)
                .AsNoTracking()
                .OrderBy(x => x.MonHocId)
                .ThenBy(x => x.ThuTu)
                .ToListAsync();
        }

        // Lấy danh sách chương theo môn học
        public async Task<List<Chuong>> LayTheoMonHocIdAsync(int monHocId)
        {
            return await _context.Chuongs
                .Include(x => x.MonHoc)
                .Where(x => x.MonHocId == monHocId)
                .AsNoTracking()
                .OrderBy(x => x.ThuTu)
                .ToListAsync();
        }

        // Lấy chương theo ID
        public async Task<Chuong?> LayTheoIdAsync(int id)
        {
            return await _context.Chuongs
                .Include(x => x.MonHoc)
                .Include(x => x.Cauhois)
                .Include(x => x.Matrandes)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // Kiểm tra môn học có tồn tại không
        public async Task<bool> KiemTraMonHocAsync(int monHocId)
        {
            return await _context.Monhocs
                .AnyAsync(x => x.Id == monHocId);
        }

        // Kiểm tra giáo viên được phân công môn học
        public async Task<bool> KiemTraPhanCongAsync(
            int nguoiDungId,
            int monHocId)
        {
            return await _context.Nguoidungs
                .AnyAsync(x =>
                    x.Id == nguoiDungId &&
                    x.MonHocs.Any(m => m.Id == monHocId));
        }

        // Kiểm tra tên chương đã tồn tại trong cùng môn học
        public async Task<bool> KiemTraTenChuongAsync(
            int monHocId,
            string tenChuong)
        {
            return await _context.Chuongs
                .AnyAsync(x =>
                    x.MonHocId == monHocId &&
                    x.TenChuong == tenChuong);
        }

        // Kiểm tra tên chương đã tồn tại khi cập nhật
        public async Task<bool> KiemTraTenChuongAsync(
            int monHocId,
            string tenChuong,
            int id)
        {
            return await _context.Chuongs
                .AnyAsync(x =>
                    x.MonHocId == monHocId &&
                    x.TenChuong == tenChuong &&
                    x.Id != id);
        }

        // Kiểm tra thứ tự chương đã tồn tại trong cùng môn học
        public async Task<bool> KiemTraThuTuChuongAsync(
            int monHocId,
            int thuTu)
        {
            return await _context.Chuongs
                .AnyAsync(x =>
                    x.MonHocId == monHocId &&
                    x.ThuTu == thuTu);
        }

        // Kiểm tra thứ tự chương đã tồn tại khi cập nhật
        public async Task<bool> KiemTraThuTuChuongAsync(
            int monHocId,
            int thuTu,
            int id)
        {
            return await _context.Chuongs
                .AnyAsync(x =>
                    x.MonHocId == monHocId &&
                    x.ThuTu == thuTu &&
                    x.Id != id);
        }

        // Thêm chương
        public async Task ThemAsync(Chuong chuong)
        {
            await _context.Chuongs.AddAsync(chuong);
            await _context.SaveChangesAsync();
        }

        // Cập nhật chương
        public async Task CapNhatAsync(Chuong chuong)
        {
            _context.Chuongs.Update(chuong);
            await _context.SaveChangesAsync();
        }

        // Xóa chương
        public async Task XoaAsync(Chuong chuong)
        {
            _context.Chuongs.Remove(chuong);
            await _context.SaveChangesAsync();
        }
    }
}
