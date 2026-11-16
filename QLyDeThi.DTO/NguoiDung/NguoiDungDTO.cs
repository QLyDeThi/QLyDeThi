
namespace QLyDeThi.DTO.NguoiDung
{
    public class NguoiDungDTO
    {
        public int Id { get; set; }

        public string MaNguoiDung { get; set; } = string.Empty;

        public string TenDangNhap { get; set; } = string.Empty;

        public string HoTen { get; set; } = string.Empty;

        public string Email { get; set; } = string.Empty;

        public string? SoDienThoai { get; set; }

        public string VaiTro { get; set; } = string.Empty;

        public bool? HoatDong { get; set; }

        public bool? BatDoiMatKhau { get; set; }

        public DateTime NgayTao { get; set; }
    }
}
