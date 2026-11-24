
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class DethiRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public DethiRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy toàn bộ danh sách đề thi
        public async Task<List<Dethi>> LayDanhSachAsync()
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Include(x => x.NguoiDuyet)
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy danh sách đề thi theo các môn học được phân công
        public async Task<List<Dethi>> LayTheoDanhSachMonHocAsync(
            List<int> danhSachMonHocId)
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Include(x => x.NguoiDuyet)
                .Where(x => danhSachMonHocId.Contains(x.MonHocId))
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy đề thi theo ID
        public async Task<Dethi?> LayTheoIdAsync(int id)
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Include(x => x.NguoiDuyet)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // Lấy danh sách đề thi theo môn học
        public async Task<List<Dethi>> LayTheoMonHocIdAsync(
            int monHocId)
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Include(x => x.NguoiDuyet)
                .Where(x => x.MonHocId == monHocId)
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy danh sách đề thi theo người tạo
        public async Task<List<Dethi>> LayTheoNguoiTaoIdAsync(
            int nguoiTaoId)
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Where(x => x.NguoiTaoId == nguoiTaoId)
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy danh sách đề thi theo trạng thái
        public async Task<List<Dethi>> LayTheoTrangThaiAsync(
            string trangThai)
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Include(x => x.NguoiDuyet)
                .Where(x => x.TrangThai == trangThai)
                .AsNoTracking()
                .ToListAsync();
        }

        // Kiểm tra đề thi có tồn tại hay không
        public async Task<bool> KiemTraTonTaiAsync(int id)
        {
            return await _context.Dethis
                .AnyAsync(x => x.Id == id);
        }

        // Thêm đề thi
        public async Task ThemAsync(Dethi deThi)
        {
            await _context.Dethis.AddAsync(deThi);
            await _context.SaveChangesAsync();
        }

        // Cập nhật đề thi
        public async Task CapNhatAsync(Dethi deThi)
        {
            if (_context.Entry(deThi).State == EntityState.Detached)
            {
                _context.Dethis.Update(deThi);
            }

            await _context.SaveChangesAsync();
        }

        // Xóa đề thi
        public async Task XoaAsync(Dethi deThi)
        {
            _context.Dethis.Remove(deThi);
            await _context.SaveChangesAsync();
        }
        // tạo đề thi thủ công
        public async Task ThemDeThiThuCongAsync(
            Dethi deThi,
            List<Cauhoidethi> danhSachCauHoi)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                // Thêm đề thi trước
                await _context.Dethis.AddAsync(deThi);
                await _context.SaveChangesAsync();

                // Gán ID đề thi vừa tạo cho từng câu hỏi
                foreach (var item in danhSachCauHoi)
                {
                    item.DeThiId = deThi.Id;
                }

                // Thêm danh sách câu hỏi
                await _context.Cauhoidethis.AddRangeAsync(danhSachCauHoi);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }


        // Thay thế danh sách câu hỏi của một đề thi
        public async Task ThayTheDanhSachCauHoiAsync(
            int deThiId,
            List<Cauhoidethi> danhSachCauHoi)
        {
            await using var transaction =
                await _context.Database.BeginTransactionAsync();

            try
            {
                // Lấy danh sách câu hỏi hiện tại của đề
                var danhSachCu = await _context.Cauhoidethis
                    .Where(x => x.DeThiId == deThiId)
                    .ToListAsync();

                // Xóa danh sách cũ
                _context.Cauhoidethis.RemoveRange(danhSachCu);
                await _context.SaveChangesAsync();

                // Gán ID đề thi cho từng câu hỏi mới
                foreach (var item in danhSachCauHoi)
                {
                    item.DeThiId = deThiId;
                }

                // Thêm danh sách câu hỏi mới
                await _context.Cauhoidethis.AddRangeAsync(danhSachCauHoi);
                await _context.SaveChangesAsync();

                await transaction.CommitAsync();
            }
            catch
            {
                await transaction.RollbackAsync();
                throw;
            }
        }

        // Kiểm tra người dùng có phải người tạo đề thi hay không
        public async Task<bool> KiemTraNguoiTaoAsync(
            int deThiId, int nguoiDungId)
        {
            return await _context.Dethis.AnyAsync(x =>
                x.Id == deThiId &&
                x.NguoiTaoId == nguoiDungId);
        }

        // Kiểm tra đề thi đã có câu hỏi hay chưa
        public async Task<bool> KiemTraCoCauHoiAsync(int deThiId)
        {
            return await _context.Cauhoidethis
                .AnyAsync(x => x.DeThiId == deThiId);
        }

        // Lấy danh sách đề thi đang chờ Bộ khảo thí duyệt
        public async Task<List<Dethi>> LayDanhSachChoDuyetAsync()
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.NguoiTao)
                .Where(x => x.TrangThai == "Pending")
                .AsNoTracking()
                .ToListAsync();
        }

        // Cập nhật trạng thái duyệt đề thi
        public async Task CapNhatTrangThaiDuyetAsync(
            Dethi deThi,
            int nguoiDuyetId,
            string trangThai,
            string? lyDoTuChoi)
        {
            deThi.TrangThai = trangThai;
            deThi.NguoiDuyetId = nguoiDuyetId;
            deThi.NgayDuyet = DateTime.Now;
            deThi.LyDoTuChoi = lyDoTuChoi;

            await _context.SaveChangesAsync();
        }

        // Lấy đầy đủ dữ liệu đề thi phục vụ chức năng xuất đề
        public async Task<Dethi?> LayDuLieuXuatDeThiAsync(int deThiId)
        {
            return await _context.Dethis
                .Include(x => x.MonHoc)
                .Include(x => x.Cauhoidethis)
                    .ThenInclude(x => x.CauHoi)
                        .ThenInclude(x => x.Dapans)
                .AsNoTracking()
                .FirstOrDefaultAsync(x => x.Id == deThiId);
        }

    }
}
