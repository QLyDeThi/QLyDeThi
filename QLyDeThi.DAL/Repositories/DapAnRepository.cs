
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class DapAnRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public DapAnRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy tất cả đáp án của một câu hỏi
        public async Task<List<Dapan>> LayTheoCauHoiIdAsync(int cauHoiId)
        {
            return await _context.Dapans
                .Where(x => x.CauHoiId == cauHoiId)
                .OrderBy(x => x.Id)
                .ToListAsync();
        }

        // Lấy đáp án theo ID
        public async Task<Dapan?> LayTheoIdAsync(int id)
        {
            return await _context.Dapans
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // Kiểm tra câu hỏi có tồn tại hay không
        public async Task<bool> KiemTraCauHoiTonTaiAsync(int cauHoiId)
        {
            return await _context.Cauhois
                .AnyAsync(x => x.Id == cauHoiId);
        }

        // Kiểm tra giáo viên có được phân công môn học của câu hỏi không
        public async Task<bool> KiemTraPhanCongAsync(
            int nguoiDungId,
            int cauHoiId)
        {
            return await _context.Cauhois
                .AnyAsync(x =>
                    x.Id == cauHoiId &&
                    x.Chuong.MonHoc.NguoiDungs
                        .Any(n => n.Id == nguoiDungId));
        }

        // Thêm đáp án
        public async Task ThemAsync(Dapan dapAn)
        {
            await _context.Dapans.AddAsync(dapAn);
            await _context.SaveChangesAsync();
        }

        // Cập nhật đáp án
        public async Task CapNhatAsync(Dapan dapAn)
        {
            _context.Dapans.Update(dapAn);
            await _context.SaveChangesAsync();
        }

        // Xóa đáp án
        public async Task XoaAsync(Dapan dapAn)
        {
            _context.Dapans.Remove(dapAn);
            await _context.SaveChangesAsync();
        }

        // Kiểm tra câu hỏi đã có đáp án nào chưa
        public async Task<bool> KiemTraCoDapAnAsync(int cauHoiId)
        {
            return await _context.Dapans
                .AnyAsync(x => x.CauHoiId == cauHoiId);
        }
    }
}
