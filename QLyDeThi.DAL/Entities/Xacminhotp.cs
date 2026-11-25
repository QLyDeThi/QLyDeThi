
namespace QLyDeThi.DAL.Entities
{
    public partial class Xacminhotp
    {
        public int Id { get; set; }

        public int NguoiDungId { get; set; }

        public string EmailNguoiNhan { get; set; } = string.Empty;

        public string MaOtpHash { get; set; } = string.Empty;

        public DateTime ThoiGianHetHan { get; set; }

        public byte SoLanNhapSai { get; set; }

        public bool DaSuDung { get; set; }

        public DateTime ThoiGianTao { get; set; }

        public DateTime? ThoiGianSuDung { get; set; }

        public virtual Nguoidung NguoiDung { get; set; } = null!;
    }
}
