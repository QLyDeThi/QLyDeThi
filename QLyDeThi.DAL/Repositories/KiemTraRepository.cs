
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;

namespace QLyDeThi.DAL.Repositories
{
    public class KiemTraRepository
    {
        private readonly QuanLyCauHoiContext _context;

        public KiemTraRepository(QuanLyCauHoiContext context)
        {
            _context = context;
        }

        public async Task<bool> KiemTraKetNoiAsync()
        {
            return await _context.Database.CanConnectAsync();
        }
    }
}
