namespace QLyDeThi.DTO.Dethi
{
    public class TaoDethiDTO
    {
        public int MonHocId { get; set; }

        public string TieuDe { get; set; } = null!;

        public int ThoiGianLam { get; set; }

        public decimal TongDiem { get; set; }

        public string CachTao { get; set; } = null!;

        public int NguoiTaoId { get; set; }
    }
}