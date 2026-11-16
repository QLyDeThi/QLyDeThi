using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Matrande
{
    public int DeThiId { get; set; }

    public int ChuongId { get; set; }

    public string LoaiCauHoi { get; set; } = null!;

    public sbyte DoKho { get; set; }

    public int SoLuong { get; set; }

    public decimal DiemMoiCau { get; set; }

    public virtual Chuong Chuong { get; set; } = null!;

    public virtual Dethi DeThi { get; set; } = null!;
}
