
using QLyDeThi.DAL.Entities;
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DTO.DapAn;

namespace QLyDeThi.BLL.Services
{
    public class DapAnService
    {
        private readonly DapAnRepository _repository;
        private readonly CauHoiRepository _cauHoiRepository;

        public DapAnService(
            DapAnRepository repository,
            CauHoiRepository cauHoiRepository)
        {
            _repository = repository;
            _cauHoiRepository = cauHoiRepository;
        }

        // Lấy danh sách đáp án của câu hỏi
        public async Task<List<DapAnDTO>> LayTheoCauHoiIdAsync(
            int cauHoiId)
        {
            var danhSach = await _repository.LayTheoCauHoiIdAsync(cauHoiId);

            return danhSach.Select(x => new DapAnDTO
            {
                Id = x.Id,
                CauHoiId = x.CauHoiId,
                NoiDung = x.NoiDung,
                LaDapAnDung = x.LaDapAnDung
            }).ToList();
        }

        // Lấy đáp án theo ID
        public async Task<DapAnDTO?> LayTheoIdAsync(int id)
        {
            var dapAn = await _repository.LayTheoIdAsync(id);

            if (dapAn == null)
                return null;

            return new DapAnDTO
            {
                Id = dapAn.Id,
                CauHoiId = dapAn.CauHoiId,
                NoiDung = dapAn.NoiDung,
                LaDapAnDung = dapAn.LaDapAnDung
            };
        }

        // Thêm đáp án
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            TaoDapAnDTO dto,
            int nguoiDungId)
        {
            if (string.IsNullOrWhiteSpace(dto.NoiDung))
                return (false, "Nội dung đáp án không được để trống.");

            var cauHoi = await _cauHoiRepository.LayTheoIdAsync(dto.CauHoiId);

            if (cauHoi == null)
                return (false, "Câu hỏi không tồn tại.");

            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn chỉ được thêm đáp án cho câu hỏi do mình tạo.");

            var dapAn = new Dapan
            {
                CauHoiId = dto.CauHoiId,
                NoiDung = dto.NoiDung.Trim(),
                LaDapAnDung = dto.LaDapAnDung
            };

            await _repository.ThemAsync(dapAn);

            return (true, "Thêm đáp án thành công.");
        }

        // Cập nhật đáp án
        public async Task<(bool ThanhCong, string ThongBao)> CapNhatAsync(
            int id,
            CapNhatDapAnDTO dto,
            int nguoiDungId)
        {
            if (string.IsNullOrWhiteSpace(dto.NoiDung))
                return (false, "Nội dung đáp án không được để trống.");

            var dapAn = await _repository.LayTheoIdAsync(id);

            if (dapAn == null)
                return (false, "Đáp án không tồn tại.");

            var cauHoi = await _cauHoiRepository.LayTheoIdAsync(
                dapAn.CauHoiId);

            if (cauHoi == null)
                return (false, "Câu hỏi không tồn tại.");

            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn chỉ được sửa đáp án của câu hỏi do mình tạo.");

            dapAn.NoiDung = dto.NoiDung.Trim();
            dapAn.LaDapAnDung = dto.LaDapAnDung;

            await _repository.CapNhatAsync(dapAn);

            return (true, "Cập nhật đáp án thành công.");
        }

        // Xóa đáp án
        public async Task<(bool ThanhCong, string ThongBao)> XoaAsync(
            int id,
            int nguoiDungId)
        {
            var dapAn = await _repository.LayTheoIdAsync(id);

            if (dapAn == null)
                return (false, "Đáp án không tồn tại.");

            var cauHoi = await _cauHoiRepository.LayTheoIdAsync(
                dapAn.CauHoiId);

            if (cauHoi == null)
                return (false, "Câu hỏi không tồn tại.");

            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn chỉ được xóa đáp án của câu hỏi do mình tạo.");

            await _repository.XoaAsync(dapAn);

            return (true, "Xóa đáp án thành công.");
        }
    }
}
