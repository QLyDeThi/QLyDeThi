
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DAL.Entities;
using QLyDeThi.DTO.Dethi;
using Microsoft.EntityFrameworkCore;

namespace QLyDeThi.BLL.Services
{
    public class DethiService
    {
        private readonly DethiRepository _repository;
        private readonly CauHoiRepository _cauHoiRepository;
        private readonly PhanCongMonHocRepository _phanCongRepository;

        public DethiService(
            DethiRepository repository,
            CauHoiRepository cauHoiRepository,
            PhanCongMonHocRepository phanCongRepository)
        {
            _repository = repository;
            _cauHoiRepository = cauHoiRepository;
            _phanCongRepository = phanCongRepository;
        }

        // Chuyển Entity sang DTO
        private DethiDTO ChuyenSangDTO(Dethi x)
        {
            return new DethiDTO
            {
                Id = x.Id,
                MonHocId = x.MonHocId,
                TieuDe = x.TieuDe,
                ThoiGianLam = x.ThoiGianLam,
                TongDiem = x.TongDiem,
                CachTao = x.CachTao,
                NguoiTaoId = x.NguoiTaoId,
                NgayTao = x.NgayTao,
                TrangThai = x.TrangThai,
                NguoiDuyetId = x.NguoiDuyetId,
                NgayDuyet = x.NgayDuyet,
                LyDoTuChoi = x.LyDoTuChoi
            };
        }

        // Lấy danh sách đề thi
        public async Task<List<DethiDTO>> LayDanhSachAsync()
        {
            var danhSach = await _repository.LayDanhSachAsync();

            return danhSach.Select(ChuyenSangDTO).ToList();
        }

        // Lấy đề thi theo ID
        public async Task<(bool ThanhCong, string ThongBao, DethiDTO? DuLieu)>
            LayTheoIdAsync(int id)
        {
            var deThi = await _repository.LayTheoIdAsync(id);

            if (deThi == null)
            {
                return (false, "Không tìm thấy đề thi.", null);
            }

            return (true, "Lấy thông tin đề thi thành công.",
                ChuyenSangDTO(deThi));
        }

        // Lấy danh sách đề thi theo môn học
        public async Task<List<DethiDTO>> LayTheoMonHocIdAsync(
            int monHocId)
        {
            var danhSach =
                await _repository.LayTheoMonHocIdAsync(monHocId);

            return danhSach.Select(ChuyenSangDTO).ToList();
        }

        // Lấy danh sách đề thi theo người tạo
        public async Task<List<DethiDTO>> LayTheoNguoiTaoIdAsync(
            int nguoiTaoId)
        {
            var danhSach =
                await _repository.LayTheoNguoiTaoIdAsync(nguoiTaoId);

            return danhSach.Select(ChuyenSangDTO).ToList();
        }

        // Lấy danh sách đề thi theo trạng thái
        public async Task<List<DethiDTO>> LayTheoTrangThaiAsync(
            string trangThai)
        {
            var danhSach =
                await _repository.LayTheoTrangThaiAsync(trangThai);

            return danhSach.Select(ChuyenSangDTO).ToList();
        }

        // Thêm đề thi
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            TaoDethiDTO dto,
            int nguoiTaoId)
        {
            if (dto.MonHocId <= 0)
            {
                return (false, "Vui lòng chọn môn học.");
            }

            if (string.IsNullOrWhiteSpace(dto.TieuDe))
            {
                return (false, "Tiêu đề đề thi không được để trống.");
            }

            if (dto.ThoiGianLam <= 0)
            {
                return (false, "Thời gian làm bài phải lớn hơn 0.");
            }

            if (dto.TongDiem <= 0)
            {
                return (false, "Tổng điểm phải lớn hơn 0.");
            }

            if (nguoiTaoId <= 0)
            {
                return (false, "Người tạo đề không hợp lệ.");
            }

            var cachTao = dto.CachTao?.Trim();

            if (cachTao != "Manual" && cachTao != "Random")
            {
                return (false, "Cách tạo đề chỉ được là Manual hoặc Random.");
            }

            // Kiểm tra giáo viên được phân công môn học
            var duocPhanCong = await _phanCongRepository
                .KiemTraPhanCongAsync(nguoiTaoId, dto.MonHocId);

            if (!duocPhanCong)
            {
                return (false, "Bạn chưa được phân công môn học này.");
            }

            var deThi = new Dethi
            {
                MonHocId = dto.MonHocId,
                TieuDe = dto.TieuDe.Trim(),
                ThoiGianLam = dto.ThoiGianLam,
                TongDiem = dto.TongDiem,
                CachTao = cachTao,
                NguoiTaoId = nguoiTaoId,
                NgayTao = DateTime.Now,
                TrangThai = "Draft"
            };

            await _repository.ThemAsync(deThi);

            return (true, "Tạo đề thi thành công.");
        }

        // Cập nhật đề thi
        public async Task<(bool ThanhCong, string ThongBao)> CapNhatAsync(
            int id, CapNhatDethiDTO dto)
        {
            var deThi = await _repository.LayTheoIdAsync(id);

            if (deThi == null)
            {
                return (false, "Không tìm thấy đề thi.");
            }

            if (string.IsNullOrWhiteSpace(dto.TieuDe))
            {
                return (false, "Tiêu đề đề thi không được để trống.");
            }

            if (dto.MonHocId <= 0)
            {
                return (false, "Vui lòng chọn môn học.");
            }

            if (dto.ThoiGianLam <= 0)
            {
                return (false, "Thời gian làm bài phải lớn hơn 0.");
            }

            if (dto.TongDiem <= 0)
            {
                return (false, "Tổng điểm phải lớn hơn 0.");
            }

            var cachTao = dto.CachTao?.Trim();

            if (cachTao != "Manual" && cachTao != "Random")
            {
                return (false, "Cách tạo đề chỉ được là Manual hoặc Random.");
            }

            deThi.MonHocId = dto.MonHocId;
            deThi.TieuDe = dto.TieuDe.Trim();
            deThi.ThoiGianLam = dto.ThoiGianLam;
            deThi.TongDiem = dto.TongDiem;
            deThi.CachTao = cachTao;

            await _repository.CapNhatAsync(deThi);

            return (true, "Cập nhật đề thi thành công.");
        }

        // Xóa đề thi
        public async Task<(bool ThanhCong, string ThongBao)> XoaAsync(
            int id)
        {
            var deThi = await _repository.LayTheoIdAsync(id);

            if (deThi == null)
            {
                return (false, "Không tìm thấy đề thi.");
            }

            await _repository.XoaAsync(deThi);

            return (true, "Xóa đề thi thành công.");
        }
        public async Task<(bool ThanhCong, string ThongBao)>
    ThemThuCongAsync(TaoDethiThuCongDTO dto, int nguoiTaoId)
        {
            if (dto.MonHocId <= 0)
                return (false, "Môn học không hợp lệ.");

            if (string.IsNullOrWhiteSpace(dto.TieuDe))
                return (false, "Tiêu đề không được để trống.");

            if (dto.TieuDe.Trim().Length > 200)
                return (false, "Tiêu đề không được vượt quá 200 ký tự.");

            if (dto.ThoiGianLam <= 0)
                return (false, "Thời gian làm bài phải lớn hơn 0.");

            if (dto.TongDiem <= 0)
                return (false, "Tổng điểm phải lớn hơn 0.");

            if (dto.DanhSachCauHoi == null ||
                !dto.DanhSachCauHoi.Any())
                return (false, "Vui lòng chọn ít nhất một câu hỏi.");

            if (dto.DanhSachCauHoi.Any(x =>
                x.CauHoiId <= 0 || x.ThuTu <= 0 || x.Diem <= 0))
                return (false, "Thông tin câu hỏi hoặc điểm không hợp lệ.");

            var danhSachId = dto.DanhSachCauHoi
                .Select(x => x.CauHoiId).ToList();

            if (danhSachId.Distinct().Count() != danhSachId.Count)
                return (false, "Danh sách không được có câu hỏi trùng nhau.");

            var danhSachThuTu = dto.DanhSachCauHoi
                .Select(x => x.ThuTu).ToList();

            if (danhSachThuTu.Distinct().Count() != danhSachThuTu.Count)
                return (false, "Thứ tự câu hỏi không được trùng nhau.");

            if (dto.DanhSachCauHoi.Sum(x => x.Diem) != dto.TongDiem)
                return (false, "Tổng điểm câu hỏi phải bằng tổng điểm đề thi.");

            var duocPhanCong = await _cauHoiRepository
                .KiemTraPhanCongAsync(nguoiTaoId, dto.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn chưa được phân công môn học này.");

            var danhSachCauHoi = await _cauHoiRepository
                .LayTheoDanhSachIdAsync(danhSachId, dto.MonHocId);

            if (danhSachCauHoi.Count != danhSachId.Count)
                return (false, "Có câu hỏi không tồn tại, không thuộc môn học hoặc đã bị ẩn.");

            var deThi = new Dethi
            {
                MonHocId = dto.MonHocId,
                TieuDe = dto.TieuDe.Trim(),
                ThoiGianLam = dto.ThoiGianLam,
                TongDiem = dto.TongDiem,
                CachTao = "Manual",
                NguoiTaoId = nguoiTaoId,
                NgayTao = DateTime.Now,
                TrangThai = "Draft"
            };

            var danhSachLienKet = dto.DanhSachCauHoi.Select(x =>
                new Cauhoidethi
                {
                    CauHoiId = x.CauHoiId,
                    ThuTu = x.ThuTu,
                    Diem = x.Diem
                }).ToList();

            await _repository.ThemDeThiThuCongAsync(
                deThi, danhSachLienKet);

            return (true, "Tạo đề thi thủ công thành công.");
        }
    }

}
