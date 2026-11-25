
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Repositories
{
    public class XacMinhOtpRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public XacMinhOtpRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        // Lấy OTP mới nhất của người dùng.
        public async Task<Xacminhotp?> LayOtpMoiNhatAsync(int nguoiDungId)
        {
            return await _context.Xacminhopts
                .Where(x => x.NguoiDungId == nguoiDungId)
                .OrderByDescending(x => x.ThoiGianTao)
                .ThenByDescending(x => x.Id)
                .FirstOrDefaultAsync();
        }

        // Vô hiệu hóa các OTP chưa được sử dụng trước đó.
        public async Task VoHieuHoaOtpCuAsync(int nguoiDungId)
        {
            var danhSachOtp = await _context.Xacminhopts
                .Where(x => x.NguoiDungId == nguoiDungId && !x.DaSuDung)
                .ToListAsync();

            foreach (var otp in danhSachOtp)
            {
                otp.DaSuDung = true;
                otp.ThoiGianSuDung = DateTime.Now;
            }

            if (danhSachOtp.Count > 0)
            {
                await _context.SaveChangesAsync();
            }
        }

        // Thêm OTP mới vào database.
        public async Task ThemAsync(Xacminhotp otp)
        {
            await _context.Xacminhopts.AddAsync(otp);
            await _context.SaveChangesAsync();
        }

        // Cập nhật trạng thái OTP.
        public async Task CapNhatAsync(Xacminhotp otp)
        {
            _context.Xacminhopts.Update(otp);
            await _context.SaveChangesAsync();
        }
    }
}
