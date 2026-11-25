
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class NguoiDungRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public NguoiDungRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy danh sách người dùng
        public async Task<List<Nguoidung>> LayDanhSachAsync()
        {
            return await _context.Nguoidungs
                .AsNoTracking()
                .ToListAsync();
        }

        // Lấy người dùng theo ID
        public async Task<Nguoidung?> LayTheoIdAsync(int id)
        {
            return await _context.Nguoidungs
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        // Lấy người dùng theo tên đăng nhập
        public async Task<Nguoidung?> LayTheoTenDangNhapAsync(string tenDangNhap)
        {
            return await _context.Nguoidungs
                .FirstOrDefaultAsync(x => x.TenDangNhap == tenDangNhap);
        }

        // Lấy người dùng theo email
        public async Task<Nguoidung?> LayTheoEmailAsync(string email)
        {
            return await _context.Nguoidungs
                .FirstOrDefaultAsync(x => x.Email == email);
        }

        // Kiểm tra mã người dùng đã tồn tại
        public async Task<bool> KiemTraMaNguoiDungAsync(string maNguoiDung)
        {
            return await _context.Nguoidungs
                .AnyAsync(x => x.MaNguoiDung == maNguoiDung);
        }

        // Kiểm tra tên đăng nhập đã tồn tại
        public async Task<bool> KiemTraTenDangNhapAsync(string tenDangNhap)
        {
            return await _context.Nguoidungs
                .AnyAsync(x => x.TenDangNhap == tenDangNhap);
        }

        // Kiểm tra email đã tồn tại
        public async Task<bool> KiemTraEmailAsync(string email)
        {
            return await _context.Nguoidungs
                .AnyAsync(x => x.Email == email);
        }

        // Kiểm tra email đã được người dùng khác sử dụng chưa
        public async Task<bool> KiemTraEmailAsync(string email, int idNguoiDung)
        {
            return await _context.Nguoidungs
                .AnyAsync(x => x.Email == email && x.Id != idNguoiDung);
        }

        // Thêm người dùng
        public async Task ThemAsync(Nguoidung nguoidung)
        {
            await _context.Nguoidungs.AddAsync(nguoidung);
            await _context.SaveChangesAsync();
        }

        // Cập nhật người dùng
        public async Task CapNhatAsync(Nguoidung nguoidung)
        {
            _context.Nguoidungs.Update(nguoidung);
            await _context.SaveChangesAsync();
        }
    }
}
