
namespace QLyDeThi.DTO.DapAn
{
    public class DapAnDTO
    {
        public int Id { get; set; }

        public int CauHoiId { get; set; }

        public string NoiDung { get; set; } = string.Empty;

        public bool LaDapAnDung { get; set; }

        public decimal Diem { get; set; }
    }
}
