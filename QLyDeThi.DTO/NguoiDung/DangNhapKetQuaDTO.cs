namespace QLyDeThi.DTO.NguoiDung
{
    public class DangNhapKetQuaDTO
    {
        public string Token { get; set; } = string.Empty;

        public string LoaiToken { get; set; } = "Bearer";

        public DateTime HetHan { get; set; }

        public NguoiDungDTO NguoiDung { get; set; } = new();
    }
}