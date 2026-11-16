using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Monhoc
{
    public int Id { get; set; }

    public string MaMon { get; set; } = null!;

    public string TenMon { get; set; } = null!;

    public bool? HoatDong { get; set; }

    public virtual ICollection<Chuong> Chuongs { get; set; } = new List<Chuong>();

    public virtual ICollection<Dethi> Dethis { get; set; } = new List<Dethi>();

    public virtual ICollection<Nguoidung> NguoiDungs { get; set; } = new List<Nguoidung>();
}
