
namespace QLyDeThi.DTO.PhanCongMonHoc
{
    public class PhanCongMonHocDTO
    {
        public int NguoiDungId { get; set; }

        public string MaNguoiDung { get; set; } = string.Empty;

        public string HoTen { get; set; } = string.Empty;

        public string VaiTro { get; set; } = string.Empty;

        public int MonHocId { get; set; }

        public string MaMon { get; set; } = string.Empty;

        public string TenMon { get; set; } = string.Empty;
    }
}
