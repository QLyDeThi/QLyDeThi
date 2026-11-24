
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
        private readonly MaTranDeRepository _maTranDeRepository;
        public DethiService(
             DethiRepository repository,
             CauHoiRepository cauHoiRepository,
             PhanCongMonHocRepository phanCongRepository,
             MaTranDeRepository maTranDeRepository)
        {
            _repository = repository;
            _cauHoiRepository = cauHoiRepository;
            _phanCongRepository = phanCongRepository;
            _maTranDeRepository = maTranDeRepository;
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

        // Lấy danh sách đề thi theo vai trò
        public async Task<(bool ThanhCong, string ThongBao, List<DethiDTO> DuLieu)>
            LayDanhSachAsync(int nguoiDungId, string vaiTro)
        {
            List<Dethi> danhSach;

            switch (vaiTro)
            {
                case "GiaoVien":
                    danhSach = await _repository.LayTheoNguoiTaoIdAsync(
                        nguoiDungId);
                    break;
                case "TruongBoMon":
                    var nguoiDung = await _phanCongRepository
                        .LayTheoNguoiDungIdAsync(nguoiDungId);

                    if (nguoiDung == null)
                    {
                        return (false, "Không tìm thấy tài khoản.", new List<DethiDTO>());
                    }

                    var danhSachMonHocId = nguoiDung.MonHocs
                        .Select(x => x.Id)
                        .ToList();

                    danhSach = await _repository
                        .LayTheoDanhSachMonHocAsync(danhSachMonHocId);
                    break;

                case "BoKhaoThi":
                    danhSach = await _repository.LayDanhSachAsync();
                    break;

                default:
                    return (false, "Bạn không có quyền xem danh sách đề thi.",
                        new List<DethiDTO>());
            }

            return (true, "Lấy danh sách đề thi thành công.",
                danhSach.Select(ChuyenSangDTO).ToList());
        }

        // Lấy đề thi theo ID và kiểm tra quyền xem
        public async Task<(bool ThanhCong, string ThongBao, DethiDTO? DuLieu)>
            LayTheoIdAsync(int id, int nguoiDungId, string vaiTro)
        {
            var deThi = await _repository.LayTheoIdAsync(id);

            if (deThi == null)
            {
                return (false, "Không tìm thấy đề thi.", null);
            }

            bool coQuyen = false;

            switch (vaiTro)
            {
                case "GiaoVien":
                    coQuyen = deThi.NguoiTaoId == nguoiDungId;
                    break;

                case "TruongBoMon":
                    coQuyen = await _phanCongRepository.KiemTraPhanCongAsync(
                        nguoiDungId, deThi.MonHocId);
                    break;

                case "BoKhaoThi":
                    coQuyen = true;
                    break;
            }

            if (!coQuyen)
            {
                return (false, "Bạn không có quyền xem đề thi này.", null);
            }

            return (true, "Lấy thông tin đề thi thành công.",
                ChuyenSangDTO(deThi));
        }

        // Lấy danh sách đề thi theo môn học và kiểm tra quyền
        public async Task<(
            bool ThanhCong,
            string ThongBao,
            List<DethiDTO> DuLieu)> LayTheoMonHocIdAsync(
                int monHocId,
                int nguoiDungId,
                string vaiTro)
        {
            if (monHocId <= 0)
            {
                return (
                    false,
                    "Môn học không hợp lệ.",
                    new List<DethiDTO>());
            }

            // Giáo viên chỉ xem đề thi do mình tạo
            if (vaiTro == "GiaoVien")
            {
                var danhSach = await _repository
                    .LayTheoMonHocIdAsync(monHocId);

                danhSach = danhSach
                    .Where(x => x.NguoiTaoId == nguoiDungId)
                    .ToList();

                return (
                    true,
                    "Lấy danh sách đề thi thành công.",
                    danhSach.Select(ChuyenSangDTO).ToList());
            }

            // Trưởng bộ môn chỉ xem môn học được phân công
            if (vaiTro == "TruongBoMon")
            {
                var duocPhanCong = await _phanCongRepository
                    .KiemTraPhanCongAsync(nguoiDungId, monHocId);

                if (!duocPhanCong)
                {
                    return (
                        false,
                        "Bạn không được phân công môn học này.",
                        new List<DethiDTO>());
                }
            }
            else if (vaiTro != "BoKhaoThi")
            {
                return (
                    false,
                    "Bạn không có quyền xem đề thi.",
                    new List<DethiDTO>());
            }

            // Trưởng bộ môn đã được kiểm tra phân công,
            // Bộ khảo thí được xem tất cả đề thi của môn học.
            var danhSachDeThi = await _repository
                .LayTheoMonHocIdAsync(monHocId);

            return (
                true,
                "Lấy danh sách đề thi thành công.",
                danhSachDeThi.Select(ChuyenSangDTO).ToList());
        }

        // Lấy danh sách đề thi theo người tạo và kiểm tra quyền
        public async Task<(
            bool ThanhCong,
            string ThongBao,
            List<DethiDTO> DuLieu)> LayTheoNguoiTaoIdAsync(
                int nguoiTaoId,
                int nguoiDungId,
                string vaiTro)
        {
            if (nguoiTaoId <= 0)
            {
                return (
                    false,
                    "Người tạo không hợp lệ.",
                    new List<DethiDTO>());
            }

            // Giáo viên chỉ được xem đề thi của chính mình
            if (vaiTro == "GiaoVien")
            {
                if (nguoiTaoId != nguoiDungId)
                {
                    return (
                        false,
                        "Bạn không có quyền xem đề thi của người khác.",
                        new List<DethiDTO>());
                }
            }
            // Trưởng bộ môn và Bộ khảo thí được truy vấn theo người tạo
            else if (vaiTro != "TruongBoMon" &&
                     vaiTro != "BoKhaoThi")
            {
                return (
                    false,
                    "Bạn không có quyền xem đề thi.",
                    new List<DethiDTO>());
            }

            var danhSach = await _repository
                .LayTheoNguoiTaoIdAsync(nguoiTaoId);

            // Trưởng bộ môn chỉ được xem đề thi thuộc môn được phân công
            if (vaiTro == "TruongBoMon")
            {
                var nguoiDung = await _phanCongRepository
                    .LayTheoNguoiDungIdAsync(nguoiDungId);

                if (nguoiDung == null)
                {
                    return (
                        false,
                        "Không tìm thấy tài khoản.",
                        new List<DethiDTO>());
                }

                var danhSachMonHocId = nguoiDung.MonHocs
                    .Select(x => x.Id)
                    .ToList();

                danhSach = danhSach
                    .Where(x => danhSachMonHocId.Contains(x.MonHocId))
                    .ToList();
            }

            return (
                true,
                "Lấy danh sách đề thi thành công.",
                danhSach.Select(ChuyenSangDTO).ToList());
        }

        // Lấy danh sách đề thi theo trạng thái và kiểm tra quyền
        public async Task<(
            bool ThanhCong,
            string ThongBao,
            List<DethiDTO> DuLieu)> LayTheoTrangThaiAsync(
                string trangThai,
                int nguoiDungId,
                string vaiTro)
        {
            // Danh sách trạng thái hợp lệ
            var danhSachTrangThai = new[]
            {
                "Draft",
                "Pending",
                "Approved",
                "Rejected"
            };

            // Kiểm tra và chuẩn hóa trạng thái
            var trangThaiChuan = danhSachTrangThai.FirstOrDefault(
                x => string.Equals(
                    x,
                    trangThai?.Trim(),
                    StringComparison.OrdinalIgnoreCase
                )
            );

            if (trangThaiChuan == null)
            {
                return (
                    false,
                    "Trạng thái không hợp lệ. Chỉ chấp nhận Draft, Pending, Approved hoặc Rejected.",
                    new List<DethiDTO>()
                );
            }

            trangThai = trangThaiChuan;

            List<Dethi> danhSach;

            switch (vaiTro)
            {
                case "GiaoVien":
                    danhSach = await _repository
                        .LayTheoTrangThaiAsync(trangThai);

                    danhSach = danhSach
                        .Where(x => x.NguoiTaoId == nguoiDungId)
                        .ToList();
                    break;

                case "TruongBoMon":
                    var nguoiDung = await _phanCongRepository
                        .LayTheoNguoiDungIdAsync(nguoiDungId);

                    if (nguoiDung == null)
                    {
                        return (
                            false,
                            "Không tìm thấy tài khoản.",
                            new List<DethiDTO>());
                    }

                    var danhSachMonHocId = nguoiDung.MonHocs
                        .Select(x => x.Id)
                        .ToList();

                    danhSach = await _repository
                        .LayTheoTrangThaiAsync(trangThai);

                    danhSach = danhSach
                        .Where(x => danhSachMonHocId.Contains(x.MonHocId))
                        .ToList();
                    break;

                case "BoKhaoThi":
                    danhSach = await _repository
                        .LayTheoTrangThaiAsync(trangThai);
                    break;

                default:
                    return (
                        false,
                        "Bạn không có quyền xem đề thi.",
                        new List<DethiDTO>());
            }

            return (
                true,
                "Lấy danh sách đề thi thành công.",
                danhSach.Select(ChuyenSangDTO).ToList());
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
            int id,
            CapNhatDethiDTO dto,
            int nguoiDungId)
        {
            // 1. Kiểm tra đề thi tồn tại
            var deThi = await _repository.LayTheoIdAsync(id);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.");

            // 2. Kiểm tra người tạo
            if (deThi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn không phải người tạo đề thi này.");

            // 3. Chỉ cập nhật đề thi Draft hoặc Rejected
            if (deThi.TrangThai != "Draft" &&
                deThi.TrangThai != "Rejected")
            {
                return (false,
                    "Chỉ được cập nhật đề thi ở trạng thái Draft hoặc Rejected.");
            }

            // 4. Kiểm tra tiêu đề
            if (string.IsNullOrWhiteSpace(dto.TieuDe))
                return (false, "Tiêu đề đề thi không được để trống.");

            if (dto.TieuDe.Trim().Length > 200)
                return (false, "Tiêu đề không được vượt quá 200 ký tự.");

            // 5. Kiểm tra thời gian làm bài
            if (dto.ThoiGianLam <= 0)
                return (false, "Thời gian làm bài phải lớn hơn 0.");

            // 6. Kiểm tra dữ liệu môn học, tổng điểm và cách tạo
            if (dto.MonHocId <= 0)
                return (false, "Vui lòng chọn môn học.");

            if (dto.TongDiem <= 0)
                return (false, "Tổng điểm phải lớn hơn 0.");

            var cachTao = dto.CachTao?.Trim();

            if (cachTao != "Manual" && cachTao != "Random")
                return (false, "Cách tạo đề chỉ được là Manual hoặc Random.");

            // 7. Kiểm tra đề đã có ma trận hoặc câu hỏi chưa
            var danhSachMaTran = await _maTranDeRepository
                .LayTheoDeThiIdAsync(id);

            bool daCoMaTran = danhSachMaTran.Any();

            bool daCoCauHoi = await _repository
                .KiemTraCoCauHoiAsync(id);

            bool daCoDuLieu = daCoMaTran || daCoCauHoi;

            // 8. Nếu đã có dữ liệu thì không cho đổi cấu hình đề
            if (daCoDuLieu)
            {
                if (dto.MonHocId != deThi.MonHocId)
                    return (false,
                        "Không thể đổi môn học vì đề thi đã có ma trận hoặc câu hỏi.");

                if (cachTao != deThi.CachTao)
                    return (false,
                        "Không thể đổi cách tạo vì đề thi đã có ma trận hoặc câu hỏi.");

                if (dto.TongDiem != deThi.TongDiem)
                    return (false,
                        "Không thể đổi tổng điểm vì đề thi đã có ma trận hoặc câu hỏi.");
            }

            // 9. Kiểm tra giáo viên được phân công môn học
            var duocPhanCong = await _phanCongRepository
                .KiemTraPhanCongAsync(nguoiDungId, dto.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn chưa được phân công môn học này.");

            // 10. Cập nhật thông tin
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
            int id,
            int nguoiDungId)
        {
            var deThi = await _repository.LayTheoIdAsync(id);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.");

            if (deThi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn không phải người tạo đề thi này.");

            if (deThi.TrangThai != "Draft")
                return (false, "Chỉ được xóa đề thi ở trạng thái Draft.");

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

        public async Task<(bool ThanhCong, string ThongBao)> SinhDeTuDongAsync(
            int deThiId,
            int nguoiDungId)
        {
            // 1. Kiểm tra đề thi
            var deThi = await _repository.LayTheoIdAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.");

            // 2. Kiểm tra người tạo
            if (deThi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn không phải người tạo đề thi này.");

            // 3. Kiểm tra trạng thái
            if (deThi.TrangThai != "Draft" &&
                deThi.TrangThai != "Rejected")
            {
                return (false,
                    "Chỉ được sinh đề khi đề thi ở trạng thái Draft hoặc Rejected.");
            }

            // 4. Kiểm tra cách tạo
            if (deThi.CachTao != "Random")
                return (false, "Đề thi này không được thiết lập theo cách tạo tự động.");

            // 5. Lấy ma trận đề
            var danhSachMaTran = await _maTranDeRepository
                .LayTheoDeThiIdAsync(deThiId);

            if (danhSachMaTran == null || !danhSachMaTran.Any())
                return (false, "Đề thi chưa có ma trận.");

            // 6. Kiểm tra tổng điểm ma trận
            decimal tongDiemMaTran = danhSachMaTran.Sum(
                x => x.SoLuong * x.DiemMoiCau);

            if (tongDiemMaTran != deThi.TongDiem)
                return (false, "Tổng điểm ma trận phải bằng tổng điểm đề thi.");

            // 7. Chuẩn bị danh sách câu hỏi được chọn
            var danhSachLienKet = new List<Cauhoidethi>();
            var danhSachIdDaChon = new HashSet<int>();

            int thuTu = 1;

            foreach (var dong in danhSachMaTran)
            {
                // Lấy câu hỏi phù hợp với dòng ma trận
                var danhSachPhuHop = await _cauHoiRepository
                    .LayTheoMaTranAsync(
                        deThi.MonHocId,
                        dong.ChuongId,
                        dong.LoaiCauHoi,
                        dong.DoKho);

                // Kiểm tra số lượng câu hỏi
                if (danhSachPhuHop.Count < dong.SoLuong)
                {
                    return (false,
                        $"Chương {dong.ChuongId}, loại {dong.LoaiCauHoi}, " +
                        $"độ khó {dong.DoKho} chỉ có {danhSachPhuHop.Count} câu, " +
                        $"nhưng cần {dong.SoLuong} câu.");
                }

                // Chọn ngẫu nhiên
                var danhSachDuocChon = danhSachPhuHop
                    .Where(x => !danhSachIdDaChon.Contains(x.Id))
                    .OrderBy(x => Guid.NewGuid())
                    .Take(dong.SoLuong)
                    .ToList();

                if (danhSachDuocChon.Count < dong.SoLuong)
                {
                    return (false, "Không đủ câu hỏi khác nhau để sinh đề.");
                }

                // Đánh dấu câu hỏi đã chọn
                foreach (var cauHoi in danhSachDuocChon)
                {
                    danhSachIdDaChon.Add(cauHoi.Id);

                    danhSachLienKet.Add(new Cauhoidethi
                    {
                        DeThiId = deThiId,
                        CauHoiId = cauHoi.Id,
                        ThuTu = thuTu,
                        Diem = dong.DiemMoiCau
                    });

                    thuTu++;
                }
            }

            // 8. Lưu danh sách câu hỏi vào đề thi
            await _repository.ThayTheDanhSachCauHoiAsync(
                deThiId,
                danhSachLienKet);

            return (true, "Sinh đề thi tự động thành công.");
        }

        // Cập nhật danh sách câu hỏi của đề thi thủ công
        public async Task<(bool ThanhCong, string ThongBao)>
            CapNhatDanhSachCauHoiAsync(
                int deThiId,
                CapNhatDanhSachCauHoiDethiDTO dto,
                int nguoiDungId)
        {
            // 1. Kiểm tra đề thi tồn tại
            var deThi = await _repository.LayTheoIdAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.");

            // 2. Kiểm tra người tạo đề
            if (deThi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn không phải người tạo đề thi này.");

            // 3. Kiểm tra trạng thái
            if (deThi.TrangThai != "Draft" &&
                deThi.TrangThai != "Rejected")
            {
                return (false,
                    "Chỉ được cập nhật câu hỏi khi đề thi ở trạng thái Draft hoặc Rejected.");
            }

            // 4. Chỉ áp dụng cho đề thi thủ công
            if (deThi.CachTao != "Manual")
                return (false,
                    "Chỉ được cập nhật danh sách câu hỏi cho đề thi thủ công.");

            // 5. Kiểm tra danh sách câu hỏi
            if (dto == null ||
                dto.DanhSachCauHoi == null ||
                !dto.DanhSachCauHoi.Any())
            {
                return (false, "Vui lòng chọn ít nhất một câu hỏi.");
            }

            // 6. Kiểm tra ID câu hỏi, thứ tự và điểm
            if (dto.DanhSachCauHoi.Any(x =>
                x.CauHoiId <= 0 ||
                x.ThuTu <= 0 ||
                x.Diem <= 0))
            {
                return (false,
                    "Thông tin câu hỏi, thứ tự hoặc điểm không hợp lệ.");
            }

            // 7. Kiểm tra câu hỏi trùng nhau
            var danhSachId = dto.DanhSachCauHoi
                .Select(x => x.CauHoiId)
                .ToList();

            if (danhSachId.Distinct().Count() != danhSachId.Count)
                return (false, "Danh sách không được có câu hỏi trùng nhau.");

            // 8. Kiểm tra thứ tự câu hỏi trùng nhau
            var danhSachThuTu = dto.DanhSachCauHoi
                .Select(x => x.ThuTu)
                .ToList();

            if (danhSachThuTu.Distinct().Count() != danhSachThuTu.Count)
                return (false, "Thứ tự câu hỏi không được trùng nhau.");

            // 9. Kiểm tra tổng điểm
            decimal tongDiem = dto.DanhSachCauHoi.Sum(x => x.Diem);

            if (tongDiem != deThi.TongDiem)
            {
                return (false,
                    $"Tổng điểm câu hỏi ({tongDiem}) phải bằng tổng điểm đề thi ({deThi.TongDiem}).");
            }

            // 10. Kiểm tra giáo viên được phân công môn học
            var duocPhanCong = await _cauHoiRepository
                .KiemTraPhanCongAsync(nguoiDungId, deThi.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn chưa được phân công môn học này.");

            // 11. Kiểm tra câu hỏi tồn tại và thuộc đúng môn học
            var danhSachCauHoi = await _cauHoiRepository
                .LayTheoDanhSachIdAsync(danhSachId, deThi.MonHocId);

            if (danhSachCauHoi.Count != danhSachId.Count)
            {
                return (false,
                    "Có câu hỏi không tồn tại, không thuộc môn học hoặc đã bị ẩn.");
            }

            // 12. Tạo danh sách liên kết câu hỏi mới
            var danhSachLienKet = dto.DanhSachCauHoi.Select(x =>
                new Cauhoidethi
                {
                    DeThiId = deThiId,
                    CauHoiId = x.CauHoiId,
                    ThuTu = x.ThuTu,
                    Diem = x.Diem
                }).ToList();

            // 13. Thay thế danh sách câu hỏi cũ
            await _repository.ThayTheDanhSachCauHoiAsync(
                deThiId,
                danhSachLienKet);

            return (true, "Cập nhật danh sách câu hỏi thành công.");
        }


        // Giáo viên gửi đề thi để Bộ khảo thí duyệt
        public async Task<(bool ThanhCong, string ThongBao)> GuiDuyetAsync(
            int deThiId,
            int nguoiDungId)
        {
            // 1. Kiểm tra đề thi tồn tại
            var deThi = await _repository.LayTheoIdAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.");

            // 2. Kiểm tra người gửi có phải người tạo đề không
            if (deThi.NguoiTaoId != nguoiDungId)
                return (false, "Bạn không phải người tạo đề thi này.");

            // 3. Chỉ gửi duyệt đề thi ở trạng thái Draft
            if (deThi.TrangThai != "Draft" && deThi.TrangThai != "Rejected")
            {
                return (false, "Chỉ được gửi duyệt đề thi ở trạng thái Draft hoặc Rejected.");
            }

            // 4. Kiểm tra đề thi đã có câu hỏi chưa
            bool daCoCauHoi = await _repository.KiemTraCoCauHoiAsync(deThiId);

            if (!daCoCauHoi)
                return (false, "Đề thi chưa có câu hỏi. Vui lòng hoàn thiện đề thi trước khi gửi duyệt.");

            // 5. Chuyển trạng thái sang Pending
            deThi.TrangThai = "Pending";

            // Xóa thông tin duyệt cũ nếu có
            deThi.NguoiDuyetId = null;
            deThi.NgayDuyet = null;
            deThi.LyDoTuChoi = null;

            await _repository.CapNhatAsync(deThi);

            return (true, "Gửi đề thi duyệt thành công.");
        }

        // Trưởng bộ môn lấy danh sách đề thi đang chờ duyệt
        public async Task<(bool ThanhCong, string ThongBao, List<DethiDTO> DuLieu)>
            LayDanhSachChoDuyetAsync(string vaiTro, int nguoiDungId)
        {
            if (vaiTro != "TruongBoMon")
            {
                return (
                    false,
                    "Chỉ Trưởng bộ môn được xem danh sách đề thi chờ duyệt.",
                    new List<DethiDTO>()
                );
            }

            // Lấy các môn học được phân công cho trưởng bộ môn
            var nguoiDung = await _phanCongRepository
                .LayTheoNguoiDungIdAsync(nguoiDungId);

            if (nguoiDung == null)
            {
                return (
                    false,
                    "Không tìm thấy tài khoản.",
                    new List<DethiDTO>()
                );
            }

            var danhSachMonHocId = nguoiDung.MonHocs
                .Select(x => x.Id)
                .ToList();

            // Lấy đề đang chờ duyệt
            var danhSach = await _repository.LayDanhSachChoDuyetAsync();

            // Chỉ giữ đề thuộc môn được phân công
            danhSach = danhSach
                .Where(x => danhSachMonHocId.Contains(x.MonHocId))
                .ToList();

            return (
                true,
                "Lấy danh sách đề thi chờ duyệt thành công.",
                danhSach.Select(ChuyenSangDTO).ToList()
            );
        }

        // Trưởng bộ môn duyệt đề thi
        public async Task<(bool ThanhCong, string ThongBao)> DuyetAsync(
            int deThiId,
            int nguoiDuyetId,
            string vaiTro)
        {
            // 1. Kiểm tra quyền
            if (vaiTro != "TruongBoMon")
                return (false, "Chỉ Trưởng bộ môn mới có quyền duyệt đề thi.");

            // 2. Kiểm tra đề thi tồn tại
            var deThi = await _repository.LayTheoIdAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.");

            // 3. Kiểm tra môn học được phân công
            var duocPhanCong = await _phanCongRepository
                .KiemTraPhanCongAsync(nguoiDuyetId, deThi.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn không được phân công môn học của đề thi này.");

            // 4. Chỉ duyệt đề đang Pending
            if (deThi.TrangThai != "Pending")
                return (false, "Chỉ được duyệt đề thi đang ở trạng thái Pending.");

            // 5. Cập nhật thông tin duyệt
            await _repository.CapNhatTrangThaiDuyetAsync(
                deThi,
                nguoiDuyetId,
                "Approved",
                null
            );

            return (true, "Duyệt đề thi thành công.");
        }

        // Trưởng bộ môn từ chối đề thi
        public async Task<(bool ThanhCong, string ThongBao)> TuChoiAsync(
            int deThiId,
            int nguoiDuyetId,
            string vaiTro,
            string lyDoTuChoi)
        {
            // 1. Kiểm tra quyền
            if (vaiTro != "TruongBoMon")
                return (false, "Chỉ Trưởng bộ môn mới có quyền từ chối đề thi.");

            // 2. Kiểm tra lý do từ chối
            if (string.IsNullOrWhiteSpace(lyDoTuChoi))
                return (false, "Vui lòng nhập lý do từ chối.");

            lyDoTuChoi = lyDoTuChoi.Trim();

            if (lyDoTuChoi.Length > 500)
                return (false, "Lý do từ chối không được vượt quá 500 ký tự.");

            // 3. Kiểm tra đề thi tồn tại
            var deThi = await _repository.LayTheoIdAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.");

            // 4. Kiểm tra môn học được phân công
            var duocPhanCong = await _phanCongRepository
                .KiemTraPhanCongAsync(nguoiDuyetId, deThi.MonHocId);

            if (!duocPhanCong)
                return (false, "Bạn không được phân công môn học của đề thi này.");

            // 5. Chỉ từ chối đề đang Pending
            if (deThi.TrangThai != "Pending")
                return (false, "Chỉ được từ chối đề thi đang ở trạng thái Pending.");

            // 6. Cập nhật thông tin từ chối
            await _repository.CapNhatTrangThaiDuyetAsync(
                deThi,
                nguoiDuyetId,
                "Rejected",
                lyDoTuChoi
            );

            return (true, "Từ chối đề thi thành công.");
        }

    }
}
