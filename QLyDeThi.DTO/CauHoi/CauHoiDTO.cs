
namespace QLyDeThi.DTO.CauHoi
{
    public class CauHoiDTO
    {
        public int Id { get; set; }

        public int MonHocId { get; set; }

        public string MaMon { get; set; } = string.Empty;

        public string TenMon { get; set; } = string.Empty;

        public int ChuongId { get; set; }

        public string TenChuong { get; set; } = string.Empty;

        public string LoaiCauHoi { get; set; } = string.Empty;

        public string NoiDung { get; set; } = string.Empty;

        public sbyte DoKho { get; set; }

        public string? DapAnMau { get; set; }

        public int NguoiTaoId { get; set; }

        public string TenNguoiTao { get; set; } = string.Empty;
    }
}
