using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Chuong
{
    public int Id { get; set; }

    public int MonHocId { get; set; }

    public string TenChuong { get; set; } = null!;

    public int ThuTu { get; set; }

    public virtual ICollection<Cauhoi> Cauhois { get; set; } = new List<Cauhoi>();

    public virtual ICollection<Matrande> Matrandes { get; set; } = new List<Matrande>();

    public virtual Monhoc MonHoc { get; set; } = null!;
}
