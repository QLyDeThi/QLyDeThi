
using QLyDeThi.DAL.Entities;
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DTO.CauHoi;

namespace QLyDeThi.BLL.Services
{
    public class CauHoiService
    {
        private readonly CauHoiRepository _repository;

        public CauHoiService(CauHoiRepository repository)
        {
            _repository = repository;
        }

        // Kiểm tra vai trò
        private bool LaGiaoVien(string vaiTro)
        {
            return vaiTro == "GiaoVien";
        }

        private bool LaBoKhaoThi(string vaiTro)
        {
            return vaiTro == "BoKhaoThi";
        }

        private bool LaTruongBoMon(string vaiTro)
        {
            return vaiTro == "TruongBoMon";
        }

        // Lấy danh sách câu hỏi theo quyền
        public async Task<List<CauHoiDTO>> LayDanhSachAsync(
            int nguoiDungId, string vaiTro)
        {
            List<Cauhoi> danhSach;

            if (LaBoKhaoThi(vaiTro))
            {
                danhSach = await _repository.LayDanhSachAsync();
            }
            else if (LaGiaoVien(vaiTro) || LaTruongBoMon(vaiTro))
            {
                danhSach = await _repository
                    .LayDanhSachTheoNguoiDungAsync(nguoiDungId);
            }
            else
            {
                return new List<CauHoiDTO>();
            }

            return danhSach.Select(ChuyenSangDTO).ToList();
        }

        // Lấy câu hỏi theo ID
        public async Task<CauHoiDTO?> LayTheoIdAsync(
            int id, int nguoiDungId, string vaiTro)
        {
            var cauHoi = await _repository.LayTheoIdAsync(id);

            if (cauHoi == null)
                return null;

            // Bộ khảo thí được xem toàn bộ câu hỏi
            if (LaBoKhaoThi(vaiTro))
                return ChuyenSangDTO(cauHoi);

            // Trưởng bộ môn và giáo viên chỉ xem môn được phân công
            if (LaGiaoVien(vaiTro) || LaTruongBoMon(vaiTro))
            {
                bool duocPhanCong =
                    await _repository.KiemTraPhanCongAsync(
                        nguoiDungId, cauHoi.MonHocId);

                if (duocPhanCong)
                    return ChuyenSangDTO(cauHoi);
            }

            return null;
        }

        // Thêm câu hỏi
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            int nguoiDungId, string vaiTro, TaoCauHoiDTO dto)
        {
            if (!LaGiaoVien(vaiTro))
                return (false, "Chỉ giáo viên mới được thêm câu hỏi.");

            if (nguoiDungId <= 0)
                return (false, "Thông tin người tạo không hợp lệ.");

            if (dto.MonHocId <= 0 || dto.ChuongId <= 0)
                return (false, "Môn học hoặc chương không hợp lệ.");

            if (string.IsNullOrWhiteSpace(dto.LoaiCauHoi))
                return (false, "Loại câu hỏi không được để trống.");

            if (string.IsNullOrWhiteSpace(dto.NoiDung))
                return (false, "Nội dung câu hỏi không được để trống.");

            // Kiểm tra chương có thuộc môn học không
            bool chuongHopLe =
                await _repository.KiemTraChuongThuocMonHocAsync(
                    dto.ChuongId, dto.MonHocId);

            if (!chuongHopLe)
                return (false, "Chương không thuộc môn học đã chọn.");

            // Kiểm tra giáo viên có được phân công môn học không
            bool duocPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    nguoiDungId, dto.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn chưa được phân công môn học này.");

            var cauHoi = new Cauhoi
            {
                MonHocId = dto.MonHocId,
                ChuongId = dto.ChuongId,
                LoaiCauHoi = dto.LoaiCauHoi.Trim(),
                NoiDung = dto.NoiDung.Trim(),
                DoKho = dto.DoKho,
                DapAnMau = dto.DapAnMau,
                NguoiTaoId = nguoiDungId,
                DaAn = false
            };

            await _repository.ThemAsync(cauHoi);

            return (true, "Thêm câu hỏi thành công.");
        }

        // Cập nhật câu hỏi
        public async Task<(bool ThanhCong, string ThongBao)> CapNhatAsync(
            int nguoiDungId, string vaiTro,
            int id, CapNhatCauHoiDTO dto)
        {
            if (!LaGiaoVien(vaiTro))
                return (false, "Chỉ giáo viên mới được sửa câu hỏi.");

            if (dto.ChuongId <= 0)
                return (false, "Chương không hợp lệ.");

            if (string.IsNullOrWhiteSpace(dto.LoaiCauHoi))
                return (false, "Loại câu hỏi không được để trống.");

            if (string.IsNullOrWhiteSpace(dto.NoiDung))
                return (false, "Nội dung câu hỏi không được để trống.");

            var cauHoi = await _repository.LayTheoIdAsync(id);

            if (cauHoi == null)
                return (false, "Không tìm thấy câu hỏi.");

            // Chỉ người tạo mới được sửa câu hỏi
            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn không có quyền sửa câu hỏi này.");

            // Kiểm tra giáo viên còn được phân công môn học không
            bool duocPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    nguoiDungId, cauHoi.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn không được phân công môn học này.");

            // Chương mới phải thuộc môn học hiện tại
            bool chuongHopLe =
                await _repository.KiemTraChuongThuocMonHocAsync(
                    dto.ChuongId, cauHoi.MonHocId);

            if (!chuongHopLe)
                return (false, "Chương không thuộc môn học của câu hỏi.");

            cauHoi.ChuongId = dto.ChuongId;
            cauHoi.LoaiCauHoi = dto.LoaiCauHoi.Trim();
            cauHoi.NoiDung = dto.NoiDung.Trim();
            cauHoi.DoKho = dto.DoKho;
            cauHoi.DapAnMau = dto.DapAnMau;

            await _repository.CapNhatAsync(cauHoi);

            return (true, "Cập nhật câu hỏi thành công.");
        }

        // Xóa câu hỏi
        public async Task<(bool ThanhCong, string ThongBao)> XoaAsync(
            int nguoiDungId, string vaiTro, int id)
        {
            if (!LaGiaoVien(vaiTro))
                return (false, "Chỉ giáo viên mới được xóa câu hỏi.");

            var cauHoi = await _repository.LayTheoIdAsync(id);

            if (cauHoi == null)
                return (false, "Không tìm thấy câu hỏi.");

            // Chỉ người tạo mới được xóa câu hỏi
            if (cauHoi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn không có quyền xóa câu hỏi này.");

            // Kiểm tra phân công
            bool duocPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    nguoiDungId, cauHoi.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn không được phân công môn học này.");

            // Không xóa câu hỏi đã được sử dụng trong đề thi
            bool daSuDung =
                await _repository.KiemTraDaSuDungAsync(id);

            if (daSuDung)
                return (false,
                    "Không thể xóa câu hỏi đã được sử dụng trong đề thi.");

            await _repository.XoaAsync(cauHoi);

            return (true, "Xóa câu hỏi thành công.");
        }

        // Chuyển Entity sang DTO
        private static CauHoiDTO ChuyenSangDTO(Cauhoi cauHoi)
        {
            return new CauHoiDTO
            {
                Id = cauHoi.Id,
                MonHocId = cauHoi.MonHocId,
                MaMon = cauHoi.Chuong.MonHoc.MaMon,
                TenMon = cauHoi.Chuong.MonHoc.TenMon,
                ChuongId = cauHoi.ChuongId,
                TenChuong = cauHoi.Chuong.TenChuong,
                LoaiCauHoi = cauHoi.LoaiCauHoi,
                NoiDung = cauHoi.NoiDung,
                DoKho = cauHoi.DoKho,
                DapAnMau = cauHoi.DapAnMau,
                NguoiTaoId = cauHoi.NguoiTaoId,
                TenNguoiTao = cauHoi.NguoiTao.HoTen
            };
        }
    }
}
