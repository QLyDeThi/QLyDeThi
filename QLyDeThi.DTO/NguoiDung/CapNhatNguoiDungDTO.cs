
namespace QLyDeThi.DTO.NguoiDung
{
    public class CapNhatNguoiDungDTO
    {
        public string HoTen { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? SoDienThoai { get; set; }

        public string VaiTro { get; set; } = string.Empty;

        public bool? HoatDong { get; set; }

        public bool? BatDoiMatKhau { get; set; }
    }
}
