
namespace QLyDeThi.DTO.NhatKyGuiMail
{
    public class NhatKyGuiMailDTO
    {
        public int Id { get; set; }

        public int NguoiDungId { get; set; }

        public string HoTenNguoiGui { get; set; } = string.Empty;

        public string EmailNguoiGui { get; set; } = string.Empty;

        public DateTime ThoiGianGui { get; set; }

        public bool ThanhCong { get; set; }

        public string? ThongBaoLoi { get; set; }
    }
}
