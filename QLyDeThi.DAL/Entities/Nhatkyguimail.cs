
namespace QLyDeThi.DAL.Entities;

public partial class Nhatkyguimail
{
    public int Id { get; set; }

    public int? NguoiDungId { get; set; }

    public string? EmailNguoiNhan { get; set; }

    public string LoaiEmail { get; set; } = "Khac";

    public string? TieuDe { get; set; }

    public DateTime ThoiGianGui { get; set; }

    public bool ThanhCong { get; set; }

    public string? ThongBaoLoi { get; set; }

    public virtual Nguoidung? NguoiDung { get; set; }
}
