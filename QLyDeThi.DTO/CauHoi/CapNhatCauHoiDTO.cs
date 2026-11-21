
namespace QLyDeThi.DTO.CauHoi
{
    public class CapNhatCauHoiDTO
    {
        public int ChuongId { get; set; }

        public string LoaiCauHoi { get; set; } = string.Empty;

        public string NoiDung { get; set; } = string.Empty;

        public sbyte DoKho { get; set; }

        public string? DapAnMau { get; set; }
    }
}
