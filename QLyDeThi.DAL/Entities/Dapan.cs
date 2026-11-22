using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Dapan
{
    public int Id { get; set; }

    public int CauHoiId { get; set; }

    public string NoiDung { get; set; } = null!;

    public bool LaDapAnDung { get; set; }

    public virtual Cauhoi CauHoi { get; set; } = null!;

    public decimal Diem { get; set; }
}
