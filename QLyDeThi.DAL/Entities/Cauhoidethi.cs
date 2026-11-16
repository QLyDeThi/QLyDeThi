using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Cauhoidethi
{
    public int DeThiId { get; set; }

    public int CauHoiId { get; set; }

    public int ThuTu { get; set; }

    public decimal Diem { get; set; }

    public virtual Cauhoi CauHoi { get; set; } = null!;

    public virtual Dethi DeThi { get; set; } = null!;
}
