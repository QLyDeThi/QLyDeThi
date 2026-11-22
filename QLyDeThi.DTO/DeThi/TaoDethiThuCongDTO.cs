namespace QLyDeThi.DTO.Dethi
{
    public class TaoDethiThuCongDTO
    {
        public int MonHocId { get; set; }

        public string TieuDe { get; set; } = null!;

        public int ThoiGianLam { get; set; }

        public decimal TongDiem { get; set; }

        public List<CauHoiDuocChonDTO> DanhSachCauHoi { get; set; } = new();
    }

    public class CauHoiDuocChonDTO
    {
        public int CauHoiId { get; set; }

        public int ThuTu { get; set; }

        public decimal Diem { get; set; }
    }
}