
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

        public async Task<List<Dapan>> LayTheoCauHoiIdAsync(int cauHoiId)
        {
            return await _context.Dapans
                .Where(x => x.CauHoiId == cauHoiId)
                .OrderBy(x => x.Id)
                .ToListAsync();
        }

        public async Task<Dapan?> LayTheoIdAsync(int id)
        {
            return await _context.Dapans
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task<bool> KiemTraCauHoiTonTaiAsync(int cauHoiId)
        {
            return await _context.Cauhois
                .AnyAsync(x => x.Id == cauHoiId);
        }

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

        // Đếm số đáp án của câu hỏi
        public async Task<int> DemSoLuongDapAnAsync(int cauHoiId)
        {
            return await _context.Dapans
                .CountAsync(x => x.CauHoiId == cauHoiId);
        }

        // Kiểm tra đã có đáp án đúng khác hay chưa
        public async Task<bool> KiemTraCoDapAnDungAsync(
            int cauHoiId,
            int? boQuaDapAnId = null)
        {
            return await _context.Dapans
                .AnyAsync(x =>
                    x.CauHoiId == cauHoiId &&
                    x.LaDapAnDung &&
                    (!boQuaDapAnId.HasValue ||
                     x.Id != boQuaDapAnId.Value));
        }

        public async Task ThemAsync(Dapan dapAn)
        {
            await _context.Dapans.AddAsync(dapAn);
            await _context.SaveChangesAsync();
        }

        public async Task CapNhatAsync(Dapan dapAn)
        {
            _context.Dapans.Update(dapAn);
            await _context.SaveChangesAsync();
        }

        public async Task XoaAsync(Dapan dapAn)
        {
            _context.Dapans.Remove(dapAn);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> KiemTraCoDapAnAsync(int cauHoiId)
        {
            return await _context.Dapans
                .AnyAsync(x => x.CauHoiId == cauHoiId);
        }

        // Kiểm tra nội dung đáp án đã tồn tại trong cùng câu hỏi chưa
        public async Task<bool> KiemTraNoiDungTrungAsync(
            int cauHoiId,
            string noiDung,
            int? boQuaDapAnId = null)
        {
            var noiDungChuanHoa = noiDung.Trim().ToLower();

            return await _context.Dapans.AnyAsync(x =>
                x.CauHoiId == cauHoiId &&
                x.NoiDung.Trim().ToLower() == noiDungChuanHoa &&
                (!boQuaDapAnId.HasValue ||
                 x.Id != boQuaDapAnId.Value));
        }
    }
}
