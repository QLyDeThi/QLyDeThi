
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DTO.PhanCongMonHoc;

namespace QLyDeThi.BLL.Services
{
    public class PhanCongMonHocService
    {
        private readonly PhanCongMonHocRepository _repository;

        public PhanCongMonHocService(
            PhanCongMonHocRepository repository)
        {
            _repository = repository;
        }

        // Lấy toàn bộ danh sách phân công
        public async Task<List<PhanCongMonHocDTO>> LayDanhSachAsync()
        {
            var danhSachNguoiDung =
                await _repository.LayDanhSachAsync();

            var ketQua = danhSachNguoiDung
                .SelectMany(nguoiDung => nguoiDung.MonHocs.Select(monHoc =>
                    new PhanCongMonHocDTO
                    {
                        NguoiDungId = nguoiDung.Id,
                        MaNguoiDung = nguoiDung.MaNguoiDung,
                        HoTen = nguoiDung.HoTen,
                        VaiTro = nguoiDung.VaiTro,

                        MonHocId = monHoc.Id,
                        MaMon = monHoc.MaMon,
                        TenMon = monHoc.TenMon
                    }))
                .ToList();

            return ketQua;
        }

        // Lấy danh sách môn học được phân công cho một người dùng
        public async Task<(bool ThanhCong, string ThongBao,
            List<PhanCongMonHocDTO> DuLieu)>
            LayTheoNguoiDungIdAsync(int nguoiDungId)
        {
            if (nguoiDungId <= 0)
            {
                return (false, "ID người dùng không hợp lệ.",
                    new List<PhanCongMonHocDTO>());
            }

            var nguoiDung =
                await _repository.LayTheoNguoiDungIdAsync(nguoiDungId);

            if (nguoiDung == null)
            {
                return (false, "Không tìm thấy người dùng.",
                    new List<PhanCongMonHocDTO>());
            }

            var ketQua = nguoiDung.MonHocs.Select(monHoc =>
                new PhanCongMonHocDTO
                {
                    NguoiDungId = nguoiDung.Id,
                    MaNguoiDung = nguoiDung.MaNguoiDung,
                    HoTen = nguoiDung.HoTen,
                    VaiTro = nguoiDung.VaiTro,

                    MonHocId = monHoc.Id,
                    MaMon = monHoc.MaMon,
                    TenMon = monHoc.TenMon
                }).ToList();

            return (true, "Lấy danh sách phân công thành công.", ketQua);
        }

        // Thêm phân công môn học
        public async Task<(bool ThanhCong, string ThongBao)>
            ThemAsync(TaoPhanCongMonHocDTO dto)
        {
            if (dto.NguoiDungId <= 0 || dto.MonHocId <= 0)
            {
                return (false, "Thông tin phân công không hợp lệ.");
            }

            // Kiểm tra người dùng
            bool nguoiDungTonTai =
                await _repository.KiemTraNguoiDungAsync(dto.NguoiDungId);

            if (!nguoiDungTonTai)
            {
                return (false, "Người dùng không tồn tại.");
            }

            // Kiểm tra môn học
            bool monHocTonTai =
                await _repository.KiemTraMonHocAsync(dto.MonHocId);

            if (!monHocTonTai)
            {
                return (false, "Môn học không tồn tại.");
            }

            // Kiểm tra phân công trùng
            bool daPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    dto.NguoiDungId,
                    dto.MonHocId);

            if (daPhanCong)
            {
                return (false, "Môn học này đã được phân công cho người dùng.");
            }

            await _repository.ThemAsync(
                dto.NguoiDungId,
                dto.MonHocId);

            return (true, "Phân công môn học thành công.");
        }

        // Hủy phân công môn học
        public async Task<(bool ThanhCong, string ThongBao)>
            HuyPhanCongAsync(int nguoiDungId, int monHocId)
        {
            if (nguoiDungId <= 0 || monHocId <= 0)
            {
                return (false, "Thông tin phân công không hợp lệ.");
            }

            bool nguoiDungTonTai =
                await _repository.KiemTraNguoiDungAsync(nguoiDungId);

            if (!nguoiDungTonTai)
            {
                return (false, "Người dùng không tồn tại.");
            }

            bool monHocTonTai =
                await _repository.KiemTraMonHocAsync(monHocId);

            if (!monHocTonTai)
            {
                return (false, "Môn học không tồn tại.");
            }

            bool daPhanCong =
                await _repository.KiemTraPhanCongAsync(
                    nguoiDungId,
                    monHocId);

            if (!daPhanCong)
            {
                return (false, "Người dùng chưa được phân công môn học này.");
            }

            await _repository.HuyPhanCongAsync(
                nguoiDungId,
                monHocId);

            return (true, "Hủy phân công môn học thành công.");
        }
    }
}
