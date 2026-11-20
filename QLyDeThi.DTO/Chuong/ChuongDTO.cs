
namespace QLyDeThi.DTO.Chuong
{
    public class ChuongDTO
    {
        public int Id { get; set; }

        public int MonHocId { get; set; }

        public string MaMon { get; set; } = string.Empty;

        public string TenMon { get; set; } = string.Empty;

        public string TenChuong { get; set; } = string.Empty;

        public int ThuTu { get; set; }
    }
}
