
namespace QLyDeThi.DTO.Dethi
{
    public class DethiDTO
    {
        public int Id { get; set; }

        public int MonHocId { get; set; }

        public string TieuDe { get; set; } = null!;

        public int ThoiGianLam { get; set; }

        public decimal TongDiem { get; set; }

        public string CachTao { get; set; } = null!;

        public int NguoiTaoId { get; set; }

        public DateTime NgayTao { get; set; }

        public string TrangThai { get; set; } = null!;

        public int? NguoiDuyetId { get; set; }

        public DateTime? NgayDuyet { get; set; }

        public string? LyDoTuChoi { get; set; }
    }
}
