using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Nguoidung
{
    public int Id { get; set; }

    public string MaNguoiDung { get; set; } = null!;

    public string TenDangNhap { get; set; } = null!;

    public string MatKhauMaHoa { get; set; } = null!;

    public string HoTen { get; set; } = null!;

    public string Email { get; set; } = null!;

    public string? SoDienThoai { get; set; }

    public string VaiTro { get; set; } = null!;

    public bool? HoatDong { get; set; }

    public bool? BatDoiMatKhau { get; set; }

    public DateTime NgayTao { get; set; }

    public virtual ICollection<Cauhoi> Cauhois { get; set; } = new List<Cauhoi>();

    public virtual ICollection<Dethi> DethiNguoiDuyets { get; set; } = new List<Dethi>();

    public virtual ICollection<Dethi> DethiNguoiTaos { get; set; } = new List<Dethi>();

    public virtual ICollection<Nhatkyguimail> Nhatkyguimails { get; set; } = new List<Nhatkyguimail>();

    public virtual ICollection<Monhoc> MonHocs { get; set; } = new List<Monhoc>();
}
