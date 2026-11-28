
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

        private string? KiemTraDuLieuTheoLoaiCauHoi(
            string loaiCauHoi,
            decimal diem,
            bool laDapAnDung)
        {
            if (loaiCauHoi == "MultipleChoice")
            {
                if (diem != 0)
                    return "Đáp án trắc nghiệm không được có điểm riêng.";

                return null;
            }

            if (loaiCauHoi == "Essay")
            {
                if (diem <= 0)
                    return "Điểm của từng ý tự luận phải lớn hơn 0.";

                if (laDapAnDung)
                    return "Đáp án tự luận không sử dụng thuộc tính đáp án đúng.";

                return null;
            }

            return "Loại câu hỏi không hợp lệ.";
        }

        public async Task<List<DapAnDTO>> LayTheoCauHoiIdAsync(
            int cauHoiId)
        {
            var danhSach =
                await _repository.LayTheoCauHoiIdAsync(cauHoiId);

            return danhSach.Select(x => new DapAnDTO
            {
                Id = x.Id,
                CauHoiId = x.CauHoiId,
                NoiDung = x.NoiDung,
                LaDapAnDung = x.LaDapAnDung,
                Diem = x.Diem
            }).ToList();
        }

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
                LaDapAnDung = dapAn.LaDapAnDung,
                Diem = dapAn.Diem
            };
        }

        // Thêm đáp án
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            TaoDapAnDTO dto,
            int nguoiDungId)
        {
            if (string.IsNullOrWhiteSpace(dto.NoiDung))
                return (false, "Nội dung đáp án không được để trống.");
            
            if (await _repository.KiemTraNoiDungTrungAsync(
                 dto.CauHoiId, dto.NoiDung))
            {
                return (false,
                    "Nội dung đáp án đã tồn tại trong câu hỏi này.");
            }
            
            var cauHoi =
                await _cauHoiRepository.LayTheoIdAsync(dto.CauHoiId);

            if (cauHoi == null)
                return (false, "Câu hỏi không tồn tại.");

            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false,
                    "Bạn chỉ được thêm đáp án cho câu hỏi do mình tạo.");

            if (!await _repository.KiemTraPhanCongAsync(
                nguoiDungId, dto.CauHoiId))
            {
                return (false,
                    "Bạn không được phân công môn học của câu hỏi này.");
            }

            var loi = KiemTraDuLieuTheoLoaiCauHoi(
                cauHoi.LoaiCauHoi,
                dto.Diem,
                dto.LaDapAnDung);

            if (loi != null)
                return (false, loi);

            // Kiểm tra giới hạn đáp án trắc nghiệm
            if (cauHoi.LoaiCauHoi == "MultipleChoice")
            {
                var soLuong =
                    await _repository.DemSoLuongDapAnAsync(dto.CauHoiId);

                if (soLuong >= 4)
                {
                    return (false,
                        "Câu hỏi trắc nghiệm chỉ được có tối đa 4 đáp án.");
                }

                // Chỉ được có một đáp án đúng
                if (dto.LaDapAnDung &&
                    await _repository.KiemTraCoDapAnDungAsync(dto.CauHoiId))
                {
                    return (false,
                        "Câu hỏi trắc nghiệm chỉ được có một đáp án đúng.");
                }
            }

            var dapAn = new Dapan
            {
                CauHoiId = dto.CauHoiId,
                NoiDung = dto.NoiDung.Trim(),
                LaDapAnDung = dto.LaDapAnDung,
                Diem = dto.Diem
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

            var cauHoi =
                await _cauHoiRepository.LayTheoIdAsync(dapAn.CauHoiId);
           
            // Kiểm tra nội dung đáp án bị trùng
            if (await _repository.KiemTraNoiDungTrungAsync(
                dapAn.CauHoiId,
                dto.NoiDung,
                id))
            {
                return (false,
                    "Nội dung đáp án đã tồn tại trong câu hỏi này.");
            }

            if (cauHoi == null)
                return (false, "Câu hỏi không tồn tại.");

            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false,
                    "Bạn chỉ được sửa đáp án của câu hỏi do mình tạo.");

            if (!await _repository.KiemTraPhanCongAsync(
                nguoiDungId, dapAn.CauHoiId))
            {
                return (false,
                    "Bạn không được phân công môn học của câu hỏi này.");
            }

            var loi = KiemTraDuLieuTheoLoaiCauHoi(
                cauHoi.LoaiCauHoi,
                dto.Diem,
                dto.LaDapAnDung);

            if (loi != null)
                return (false, loi);

            // Không cho phép có hai đáp án đúng
            if (cauHoi.LoaiCauHoi == "MultipleChoice" &&
                dto.LaDapAnDung &&
                await _repository.KiemTraCoDapAnDungAsync(
                    dapAn.CauHoiId, id))
            {
                return (false,
                    "Câu hỏi trắc nghiệm chỉ được có một đáp án đúng.");
            }

            dapAn.NoiDung = dto.NoiDung.Trim();
            dapAn.LaDapAnDung = dto.LaDapAnDung;
            dapAn.Diem = dto.Diem;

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

            var cauHoi =
                await _cauHoiRepository.LayTheoIdAsync(dapAn.CauHoiId);

            if (cauHoi == null)
                return (false, "Câu hỏi không tồn tại.");

            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false,
                    "Bạn chỉ được xóa đáp án của câu hỏi do mình tạo.");

            if (!await _repository.KiemTraPhanCongAsync(
                nguoiDungId, dapAn.CauHoiId))
            {
                return (false,
                    "Bạn không được phân công môn học của câu hỏi này.");
            }

            await _repository.XoaAsync(dapAn);

            return (true, "Xóa đáp án thành công.");
        }



    }
}
