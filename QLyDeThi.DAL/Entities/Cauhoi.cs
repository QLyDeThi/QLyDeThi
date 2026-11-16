using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Cauhoi
{
    public int Id { get; set; }

    public int MonHocId { get; set; }

    public int ChuongId { get; set; }

    public string LoaiCauHoi { get; set; } = null!;

    public string NoiDung { get; set; } = null!;

    public sbyte DoKho { get; set; }

    public string? DapAnMau { get; set; }

    public int NguoiTaoId { get; set; }

    public bool DaAn { get; set; }

    public virtual ICollection<Cauhoidethi> Cauhoidethis { get; set; } = new List<Cauhoidethi>();

    public virtual Chuong Chuong { get; set; } = null!;

    public virtual ICollection<Dapan> Dapans { get; set; } = new List<Dapan>();

    public virtual Nguoidung NguoiTao { get; set; } = null!;
}
