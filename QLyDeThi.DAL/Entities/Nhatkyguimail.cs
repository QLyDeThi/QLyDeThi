using System;
using System.Collections.Generic;

namespace QLyDeThi.DAL.Entities;

public partial class Nhatkyguimail
{
    public int Id { get; set; }

    public int NguoiDungId { get; set; }

    public DateTime ThoiGianGui { get; set; }

    public bool ThanhCong { get; set; }

    public string? ThongBaoLoi { get; set; }

    public virtual Nguoidung NguoiDung { get; set; } = null!;
}
