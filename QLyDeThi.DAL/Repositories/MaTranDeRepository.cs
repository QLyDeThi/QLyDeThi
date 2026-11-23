
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class MaTranDeRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public MaTranDeRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy toàn bộ ma trận của một đề thi
        public async Task<List<Matrande>> LayTheoDeThiIdAsync(int deThiId)
        {
            return await _context.Matrandes
                .Include(x => x.Chuong)
                .Where(x => x.DeThiId == deThiId)
                .OrderBy(x => x.ChuongId)
                .ThenBy(x => x.LoaiCauHoi)
                .ThenBy(x => x.DoKho)
                .ToListAsync();
        }

        // Lấy một dòng ma trận theo khóa chính ghép
        public async Task<Matrande?> LayTheoKhoaChinhAsync(
            int deThiId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho)
        {
            return await _context.Matrandes
                .Include(x => x.Chuong)
                .FirstOrDefaultAsync(x =>
                    x.DeThiId == deThiId &&
                    x.ChuongId == chuongId &&
                    x.LoaiCauHoi == loaiCauHoi &&
                    x.DoKho == doKho);
        }

        // Kiểm tra chương có tồn tại
        public async Task<bool> KiemTraChuongTonTaiAsync(int chuongId)
        {
            return await _context.Chuongs
                .AnyAsync(x => x.Id == chuongId);
        }

        // Kiểm tra chương có thuộc môn học của đề thi hay không
        public async Task<bool> KiemTraChuongThuocMonHocDeThiAsync(
            int chuongId,
            int deThiId)
        {
            return await _context.Dethis
                .AnyAsync(x =>
                    x.Id == deThiId &&
                    x.MonHocId == _context.Chuongs
                        .Where(c => c.Id == chuongId)
                        .Select(c => c.MonHocId)
                        .FirstOrDefault());
        }

        // Thêm một dòng ma trận
        public async Task ThemAsync(Matrande maTran)
        {
            await _context.Matrandes.AddAsync(maTran);
            await _context.SaveChangesAsync();
        }

        // Cập nhật một dòng ma trận
        public async Task CapNhatAsync(Matrande maTran)
        {
            _context.Matrandes.Update(maTran);
            await _context.SaveChangesAsync();
        }

        // Xóa một dòng ma trận
        public async Task XoaAsync(Matrande maTran)
        {
            _context.Matrandes.Remove(maTran);
            await _context.SaveChangesAsync();
        }

        // Kiểm tra đề thi có tồn tại hay không
        public async Task<bool> KiemTraDeThiTonTaiAsync(int deThiId)
        {
            return await _context.Dethis
                .AnyAsync(x => x.Id == deThiId);
        }

        // Lấy thông tin đề thi
        public async Task<Dethi?> LayDeThiTheoIdAsync(int deThiId)
        {
            return await _context.Dethis
                .FirstOrDefaultAsync(x => x.Id == deThiId);
        }
    }
}
