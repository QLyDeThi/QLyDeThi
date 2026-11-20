
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DAL.Entities;
using QLyDeThi.DTO.MonHoc;

namespace QLyDeThi.BLL.Services
{
    public class MonHocService
    {
        private readonly MonHocRepository _repository;

        public MonHocService(MonHocRepository repository)
        {
            _repository = repository;
        }

        // Lấy danh sách môn học
        public async Task<List<MonHocDTO>> LayDanhSachAsync()
        {
            var danhSach = await _repository.LayDanhSachAsync();

            return danhSach.Select(x => new MonHocDTO
            {
                Id = x.Id,
                MaMon = x.MaMon,
                TenMon = x.TenMon,
                HoatDong = x.HoatDong
            }).ToList();
        }

        // Lấy môn học theo ID
        public async Task<(bool ThanhCong, string ThongBao, MonHocDTO? DuLieu)>
            LayTheoIdAsync(int id)
        {
            var monHoc = await _repository.LayTheoIdAsync(id);

            if (monHoc == null)
            {
                return (false, "Không tìm thấy môn học.", null);
            }

            var ketQua = new MonHocDTO
            {
                Id = monHoc.Id,
                MaMon = monHoc.MaMon,
                TenMon = monHoc.TenMon,
                HoatDong = monHoc.HoatDong
            };

            return (true, "Lấy thông tin môn học thành công.", ketQua);
        }

        // Thêm môn học
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            TaoMonHocDTO dto)
        {
            if (string.IsNullOrWhiteSpace(dto.MaMon))
            {
                return (false, "Mã môn học không được để trống.");
            }

            if (string.IsNullOrWhiteSpace(dto.TenMon))
            {
                return (false, "Tên môn học không được để trống.");
            }

            string maMon = dto.MaMon.Trim();
            string tenMon = dto.TenMon.Trim();

            if (await _repository.KiemTraMaMonAsync(maMon))
            {
                return (false, "Mã môn học đã tồn tại.");
            }

            if (await _repository.KiemTraTenMonAsync(tenMon))
            {
                return (false, "Tên môn học đã tồn tại.");
            }

            var monHoc = new Monhoc
            {
                MaMon = maMon,
                TenMon = tenMon,
                HoatDong = true
            };

            await _repository.ThemAsync(monHoc);

            return (true, "Thêm môn học thành công.");
        }

        // Cập nhật môn học
        public async Task<(bool ThanhCong, string ThongBao)> CapNhatAsync(
            int id, CapNhatMonHocDTO dto)
        {
            var monHoc = await _repository.LayTheoIdAsync(id);

            if (monHoc == null)
            {
                return (false, "Không tìm thấy môn học.");
            }

            if (string.IsNullOrWhiteSpace(dto.MaMon))
            {
                return (false, "Mã môn học không được để trống.");
            }

            if (string.IsNullOrWhiteSpace(dto.TenMon))
            {
                return (false, "Tên môn học không được để trống.");
            }

            string maMon = dto.MaMon.Trim();
            string tenMon = dto.TenMon.Trim();

            if (await _repository.KiemTraMaMonAsync(maMon, id))
            {
                return (false, "Mã môn học đã được sử dụng.");
            }

            if (await _repository.KiemTraTenMonAsync(tenMon, id))
            {
                return (false, "Tên môn học đã được sử dụng.");
            }

            monHoc.MaMon = maMon;
            monHoc.TenMon = tenMon;

            await _repository.CapNhatAsync(monHoc);

            return (true, "Cập nhật môn học thành công.");
        }

        // Ngừng hoạt động môn học
        public async Task<(bool ThanhCong, string ThongBao)> NgungHoatDongAsync(
            int id)
        {
            var monHoc = await _repository.LayTheoIdAsync(id);

            if (monHoc == null)
            {
                return (false, "Không tìm thấy môn học.");
            }

            if (monHoc.HoatDong == false)
            {
                return (false, "Môn học đã ngừng hoạt động trước đó.");
            }

            monHoc.HoatDong = false;

            await _repository.CapNhatAsync(monHoc);

            return (true, "Ngừng hoạt động môn học thành công.");
        }

        // Mở lại hoạt động môn học
        public async Task<(bool ThanhCong, string ThongBao)> MoHoatDongAsync(
            int id)
        {
            var monHoc = await _repository.LayTheoIdAsync(id);

            if (monHoc == null)
            {
                return (false, "Không tìm thấy môn học.");
            }

            if (monHoc.HoatDong == true)
            {
                return (false, "Môn học đang hoạt động.");
            }

            monHoc.HoatDong = true;

            await _repository.CapNhatAsync(monHoc);

            return (true, "Mở hoạt động môn học thành công.");
        }

    }
}
