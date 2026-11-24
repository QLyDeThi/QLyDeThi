namespace QLyDeThi.DTO.MaTranDe
{
    public class MaTranDeDTO
    {
        public int DeThiId { get; set; }

        public int ChuongId { get; set; }

        public string TenChuong { get; set; } = string.Empty;

        public string LoaiCauHoi { get; set; } = string.Empty;

        public sbyte DoKho { get; set; }

        public int SoLuong { get; set; }

        public decimal DiemMoiCau { get; set; }
    }
}