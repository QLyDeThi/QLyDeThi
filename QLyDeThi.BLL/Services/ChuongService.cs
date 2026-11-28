
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DAL.Entities;
using QLyDeThi.DTO.Chuong;

namespace QLyDeThi.BLL.Services
{
    public class ChuongService
    {
        private readonly ChuongRepository _repository;

        public ChuongService(ChuongRepository repository)
        {
            _repository = repository;
        }

        // Lấy toàn bộ danh sách chương
        public async Task<List<ChuongDTO>> LayDanhSachAsync()
        {
            var danhSach = await _repository.LayDanhSachAsync();

            return danhSach.Select(x => new ChuongDTO
            {
                Id = x.Id,
                MonHocId = x.MonHocId,
                MaMon = x.MonHoc.MaMon,
                TenMon = x.MonHoc.TenMon,
                TenChuong = x.TenChuong,
                ThuTu = x.ThuTu
            }).ToList();
        }

        // Lấy danh sách chương theo môn học
        public async Task<List<ChuongDTO>> LayTheoMonHocIdAsync(int monHocId)
        {
            var danhSach =
                await _repository.LayTheoMonHocIdAsync(monHocId);

            return danhSach.Select(x => new ChuongDTO
            {
                Id = x.Id,
                MonHocId = x.MonHocId,
                MaMon = x.MonHoc.MaMon,
                TenMon = x.MonHoc.TenMon,
                TenChuong = x.TenChuong,
                ThuTu = x.ThuTu
            }).ToList();
        }

        // Lấy chương theo ID
        public async Task<ChuongDTO?> LayTheoIdAsync(int id)
        {
            var chuong = await _repository.LayTheoIdAsync(id);

            if (chuong == null)
                return null;

            return new ChuongDTO
            {
                Id = chuong.Id,
                MonHocId = chuong.MonHocId,
                MaMon = chuong.MonHoc.MaMon,
                TenMon = chuong.MonHoc.TenMon,
                TenChuong = chuong.TenChuong,
                ThuTu = chuong.ThuTu
            };
        }

        // Thêm chương
        public async Task<(bool ThanhCong, string ThongBao)>
            ThemAsync(int nguoiDungId, TaoChuongDTO dto)
        {
            if (dto.MonHocId <= 0)
                return (false, "Môn học không hợp lệ.");

            if (string.IsNullOrWhiteSpace(dto.TenChuong))
                return (false, "Tên chương không được để trống.");

            if (dto.ThuTu <= 0)
                return (false, "Thứ tự chương phải lớn hơn 0.");

            bool monHocTonTai =
                await _repository.KiemTraMonHocAsync(dto.MonHocId);

            if (!monHocTonTai)
                return (false, "Môn học không tồn tại.");

            bool duocPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    nguoiDungId, dto.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn không được phân công môn học này.");

            bool trungTen =
                await _repository.KiemTraTenChuongAsync(
                    dto.MonHocId, dto.TenChuong.Trim());

            if (trungTen)
                return (false, "Tên chương đã tồn tại trong môn học này.");

            bool trungThuTu =
                await _repository.KiemTraThuTuChuongAsync(
                    dto.MonHocId, dto.ThuTu);

            if (trungThuTu)
                return (false, "Thứ tự chương đã tồn tại trong môn học này.");

            var chuong = new Chuong
            {
                MonHocId = dto.MonHocId,
                TenChuong = dto.TenChuong.Trim(),
                ThuTu = dto.ThuTu
            };

            await _repository.ThemAsync(chuong);

            return (true, "Thêm chương thành công.");
        }

        // Cập nhật chương
        public async Task<(bool ThanhCong, string ThongBao)>
            CapNhatAsync(int nguoiDungId, int id, CapNhatChuongDTO dto)
        {
            if (id <= 0)
                return (false, "ID chương không hợp lệ.");

            if (string.IsNullOrWhiteSpace(dto.TenChuong))
                return (false, "Tên chương không được để trống.");

            if (dto.ThuTu <= 0)
                return (false, "Thứ tự chương phải lớn hơn 0.");

            var chuong = await _repository.LayTheoIdAsync(id);

            if (chuong == null)
                return (false, "Không tìm thấy chương.");

            bool duocPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    nguoiDungId, chuong.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn không có quyền sửa chương này.");

            bool trungTen =
                await _repository.KiemTraTenChuongAsync(
                    chuong.MonHocId,
                    dto.TenChuong.Trim(),
                    id);

            if (trungTen)
                return (false, "Tên chương đã tồn tại trong môn học này.");

            bool trungThuTu =
            await _repository.KiemTraThuTuChuongAsync(
                chuong.MonHocId,
                dto.ThuTu,
                id);

            if (trungThuTu)
                return (false, "Thứ tự chương đã tồn tại trong môn học này.");

            chuong.TenChuong = dto.TenChuong.Trim();
            chuong.ThuTu = dto.ThuTu;

            await _repository.CapNhatAsync(chuong);

            return (true, "Cập nhật chương thành công.");
        }

        // Xóa chương
        public async Task<(bool ThanhCong, string ThongBao)>
            XoaAsync(int nguoiDungId, int id)
        {
            if (id <= 0)
                return (false, "ID chương không hợp lệ.");

            var chuong = await _repository.LayTheoIdAsync(id);

            if (chuong == null)
                return (false, "Không tìm thấy chương.");

            bool duocPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    nguoiDungId, chuong.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn không có quyền xóa chương này.");

            if (chuong.Cauhois.Any() || chuong.Matrandes.Any())
                return (false, "Không thể xóa chương đã có câu hỏi hoặc ma trận đề liên kết.");

            await _repository.XoaAsync(chuong);

            return (true, "Xóa chương thành công.");
        }
    }
}
