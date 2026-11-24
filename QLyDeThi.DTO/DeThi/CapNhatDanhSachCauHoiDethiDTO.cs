
namespace QLyDeThi.DTO.Dethi
{
    public class CapNhatDanhSachCauHoiDethiDTO
    {
        public List<CauHoiCapNhatDethiDTO> DanhSachCauHoi { get; set; }
            = new List<CauHoiCapNhatDethiDTO>();
    }

    public class CauHoiCapNhatDethiDTO
    {
        public int CauHoiId { get; set; }

        public int ThuTu { get; set; }

        public decimal Diem { get; set; }
    }
}
