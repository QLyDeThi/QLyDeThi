
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class CauHoiRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public CauHoiRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy toàn bộ danh sách câu hỏi
        public async Task<List<Cauhoi>> LayDanhSachAsync()
        {
            return await _context.Cauhois
                .Include(x => x.Chuong)
                    .ThenInclude(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy câu hỏi theo ID
        public async Task<Cauhoi?> LayTheoIdAsync(int id)
        {
            return await _context.Cauhois
                .Include(x => x.Chuong)
                    .ThenInclude(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // Lấy câu hỏi theo môn học
        public async Task<List<Cauhoi>> LayTheoMonHocIdAsync(int monHocId)
        {
            return await _context.Cauhois
                .Include(x => x.Chuong)
                    .ThenInclude(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Where(x => x.Chuong.MonHocId == monHocId)
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy câu hỏi thuộc các môn được phân công cho người dùng
        public async Task<List<Cauhoi>> LayDanhSachTheoNguoiDungAsync(
            int nguoiDungId)
        {
            return await _context.Cauhois
                .Include(x => x.Chuong)
                    .ThenInclude(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Where(x => x.Chuong.MonHoc.NguoiDungs
                    .Any(n => n.Id == nguoiDungId))
                .AsNoTracking()
                .ToListAsync();
        }

        // Kiểm tra chương có tồn tại và thuộc môn học hay không
        public async Task<bool> KiemTraChuongThuocMonHocAsync(
            int chuongId, int monHocId)
        {
            return await _context.Chuongs
                .AnyAsync(x => x.Id == chuongId && x.MonHocId == monHocId);
        }

        // Kiểm tra người dùng được phân công môn học hay không
        public async Task<bool> KiemTraPhanCongAsync(
            int nguoiDungId, int monHocId)
        {
            return await _context.Nguoidungs
                .AnyAsync(x => x.Id == nguoiDungId &&
                    x.MonHocs.Any(m => m.Id == monHocId));
        }

        // Kiểm tra câu hỏi đã được sử dụng trong đề thi chưa
        public async Task<bool> KiemTraDaSuDungAsync(int cauHoiId)
        {
            return await _context.Cauhoidethis
                .AnyAsync(x => x.CauHoiId == cauHoiId);
        }

        // Thêm câu hỏi
        public async Task ThemAsync(Cauhoi cauHoi)
        {
            _context.Cauhois.Add(cauHoi);
            await _context.SaveChangesAsync();
        }

        // Cập nhật câu hỏi
        public async Task CapNhatAsync(Cauhoi cauHoi)
        {
            _context.Cauhois.Update(cauHoi);
            await _context.SaveChangesAsync();
        }

        // Xóa câu hỏi
        public async Task XoaAsync(Cauhoi cauHoi)
        {
            _context.Cauhois.Remove(cauHoi);
            await _context.SaveChangesAsync();
        }

        // Lấy danh sách câu hỏi được chọn để tạo đề thi
        public async Task<List<Cauhoi>> LayTheoDanhSachIdAsync(
            List<int> danhSachId, int monHocId)
        {
            return await _context.Cauhois
                .Where(x =>
                    danhSachId.Contains(x.Id) &&
                    x.MonHocId == monHocId &&
                    !x.DaAn)
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy câu hỏi phù hợp với điều kiện của ma trận đề
        public async Task<List<Cauhoi>> LayTheoMaTranAsync(
            int monHocId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho)
        {
            return await _context.Cauhois
                .Where(x =>
                    x.MonHocId == monHocId &&
                    x.ChuongId == chuongId &&
                    x.LoaiCauHoi == loaiCauHoi &&
                    x.DoKho == doKho &&
                    !x.DaAn)
                .AsNoTracking()
                .ToListAsync();
        }
    }
}
