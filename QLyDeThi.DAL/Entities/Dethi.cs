using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Dethi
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

    public virtual ICollection<Cauhoidethi> Cauhoidethis { get; set; } = new List<Cauhoidethi>();

    public virtual ICollection<Matrande> Matrandes { get; set; } = new List<Matrande>();

    public virtual Monhoc MonHoc { get; set; } = null!;

    public virtual Nguoidung? NguoiDuyet { get; set; }

    public virtual Nguoidung NguoiTao { get; set; } = null!;
}
