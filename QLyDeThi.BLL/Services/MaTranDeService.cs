
using QLyDeThi.DAL.Entities;
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DTO.MaTranDe;

namespace QLyDeThi.BLL.Services
{
    public class MaTranDeService
    {
        private readonly MaTranDeRepository _repository;
        private readonly DethiRepository _deThiRepository;

        public MaTranDeService(
            MaTranDeRepository repository,
            DethiRepository deThiRepository)
        {
            _repository = repository;
            _deThiRepository = deThiRepository;
        }

        // Kiểm tra dữ liệu ma trận
        private string? KiemTraDuLieu(
            string loaiCauHoi,
            sbyte doKho,
            int soLuong,
            decimal diemMoiCau)
        {
            if (loaiCauHoi != "MultipleChoice" &&
                loaiCauHoi != "Essay")
            {
                return "Loại câu hỏi không hợp lệ.";
            }

            if (doKho < 1 || doKho > 3)
            {
                return "Độ khó phải nằm trong khoảng từ 1 đến 3.";
            }

            if (soLuong <= 0)
            {
                return "Số lượng câu hỏi phải lớn hơn 0.";
            }

            if (diemMoiCau <= 0)
            {
                return "Điểm mỗi câu phải lớn hơn 0.";
            }

            return null;
        }

        // Kiểm tra quyền chỉnh sửa ma trận đề
        private async Task<string?> KiemTraQuyenChinhSuaAsync(
            int deThiId,
            int nguoiDungId)
        {
            var deThi = await _deThiRepository.LayTheoIdAsync(deThiId);

            if (deThi == null)
                return "Đề thi không tồn tại.";

            if (deThi.NguoiTaoId != nguoiDungId)
                return "Bạn không phải người tạo đề thi này.";

            if (deThi.TrangThai != "Draft")
                return "Chỉ được chỉnh sửa ma trận khi đề thi ở trạng thái Draft.";

            return null;
        }

        // Kiểm tra tổng điểm ma trận không vượt quá tổng điểm đề thi
        private async Task<string?> KiemTraTongDiemAsync(
            int deThiId,
            decimal diemDongMoi,
            decimal diemDongCu = 0)
        {
            var deThi = await _deThiRepository.LayTheoIdAsync(deThiId);

            if (deThi == null)
                return "Đề thi không tồn tại.";

            var danhSachMaTran = await _repository.LayTheoDeThiIdAsync(deThiId);

            decimal tongDiemHienTai = danhSachMaTran.Sum(
                x => x.SoLuong * x.DiemMoiCau);

            decimal tongDiemSauCapNhat =
                tongDiemHienTai - diemDongCu + diemDongMoi;

            if (tongDiemSauCapNhat > deThi.TongDiem)
            {
                return $"Tổng điểm ma trận ({tongDiemSauCapNhat}) " +
                       $"không được vượt quá tổng điểm đề thi ({deThi.TongDiem}).";
            }

            return null;
        }

        // Lấy danh sách ma trận theo đề thi
        public async Task<List<MaTranDeDTO>> LayTheoDeThiIdAsync(
            int deThiId)
        {
            var danhSach = await _repository.LayTheoDeThiIdAsync(deThiId);

            return danhSach.Select(x => new MaTranDeDTO
            {
                DeThiId = x.DeThiId,
                ChuongId = x.ChuongId,
                TenChuong = x.Chuong.TenChuong,
                LoaiCauHoi = x.LoaiCauHoi,
                DoKho = x.DoKho,
                SoLuong = x.SoLuong,
                DiemMoiCau = x.DiemMoiCau
            }).ToList();
        }

        // Lấy một dòng ma trận theo khóa chính
        public async Task<MaTranDeDTO?> LayTheoKhoaChinhAsync(
            int deThiId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho)
        {
            var maTran = await _repository.LayTheoKhoaChinhAsync(
                deThiId, chuongId, loaiCauHoi, doKho);

            if (maTran == null)
                return null;

            return new MaTranDeDTO
            {
                DeThiId = maTran.DeThiId,
                ChuongId = maTran.ChuongId,
                TenChuong = maTran.Chuong.TenChuong,
                LoaiCauHoi = maTran.LoaiCauHoi,
                DoKho = maTran.DoKho,
                SoLuong = maTran.SoLuong,
                DiemMoiCau = maTran.DiemMoiCau
            };
        }

        // Thêm một dòng ma trận
        public async Task<(bool ThanhCong, string ThongBao)> ThemAsync(
            TaoMaTranDeDTO dto,
            int nguoiDungId)
        {

            var loiQuyen = await KiemTraQuyenChinhSuaAsync(
                dto.DeThiId, nguoiDungId);

            if (loiQuyen != null)
                return (false, loiQuyen);

            var loi = KiemTraDuLieu(
                dto.LoaiCauHoi,
                dto.DoKho,
                dto.SoLuong,
                dto.DiemMoiCau);

            if (loi != null)
                return (false, loi);

            var tonTai = await _repository.KiemTraChuongTonTaiAsync(dto.ChuongId);

            if (!tonTai)
                return (false, "Chương không tồn tại.");

            var dungMonHoc = await _repository.KiemTraChuongThuocMonHocDeThiAsync(
                dto.ChuongId, dto.DeThiId);

            if (!dungMonHoc)
                return (false, "Chương không thuộc môn học của đề thi.");

            var daTonTai = await _repository.LayTheoKhoaChinhAsync(
                dto.DeThiId,
                dto.ChuongId,
                dto.LoaiCauHoi,
                dto.DoKho);

            if (daTonTai != null)
                return (false, "Dòng ma trận này đã tồn tại.");

            // Kiểm tra tổng điểm ma trận
            decimal diemDongMoi = dto.SoLuong * dto.DiemMoiCau;

            var loiTongDiem = await KiemTraTongDiemAsync(
                dto.DeThiId,
                diemDongMoi);

            if (loiTongDiem != null)
                return (false, loiTongDiem);

            var maTran = new Matrande
            {
                DeThiId = dto.DeThiId,
                ChuongId = dto.ChuongId,
                LoaiCauHoi = dto.LoaiCauHoi,
                DoKho = dto.DoKho,
                SoLuong = dto.SoLuong,
                DiemMoiCau = dto.DiemMoiCau
            };

            await _repository.ThemAsync(maTran);

            return (true, "Thêm ma trận đề thi thành công.");
        }

        // Cập nhật một dòng ma trận
        public async Task<(bool ThanhCong, string ThongBao)> CapNhatAsync(
            int deThiId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho,
            CapNhatMaTranDeDTO dto,
            int nguoiDungId)
        {
            // Kiểm tra quyền chỉnh sửa
            var loiQuyen = await KiemTraQuyenChinhSuaAsync(
                deThiId, nguoiDungId);

            if (loiQuyen != null)
                return (false, loiQuyen);

            // Kiểm tra dữ liệu
            var loi = KiemTraDuLieu(
                loaiCauHoi,
                doKho,
                dto.SoLuong,
                dto.DiemMoiCau);

            if (loi != null)
                return (false, loi);

            // Tìm dòng ma trận
            var maTran = await _repository.LayTheoKhoaChinhAsync(
                deThiId, chuongId, loaiCauHoi, doKho);

            if (maTran == null)
                return (false, "Dòng ma trận không tồn tại.");

            // Tính điểm dòng ma trận cũ
            decimal diemDongCu = maTran.SoLuong * maTran.DiemMoiCau;

            // Tính điểm dòng ma trận mới
            decimal diemDongMoi = dto.SoLuong * dto.DiemMoiCau;

            // Kiểm tra tổng điểm sau khi cập nhật
            var loiTongDiem = await KiemTraTongDiemAsync(
                deThiId,
                diemDongMoi,
                diemDongCu);

            if (loiTongDiem != null)
                return (false, loiTongDiem);

            // Cập nhật thông tin
            maTran.SoLuong = dto.SoLuong;
            maTran.DiemMoiCau = dto.DiemMoiCau;

            await _repository.CapNhatAsync(maTran);

            return (true, "Cập nhật ma trận đề thi thành công.");
        }

        // Xóa một dòng ma trận
        public async Task<(bool ThanhCong, string ThongBao)> XoaAsync(
            int deThiId,
            int chuongId,
            string loaiCauHoi,
            sbyte doKho,
            int nguoiDungId)
        {
            // Kiểm tra quyền chỉnh sửa
            var loiQuyen = await KiemTraQuyenChinhSuaAsync(
                deThiId, nguoiDungId);

            if (loiQuyen != null)
                return (false, loiQuyen);

            // Tìm dòng ma trận
            var maTran = await _repository.LayTheoKhoaChinhAsync(
                deThiId, chuongId, loaiCauHoi, doKho);

            if (maTran == null)
                return (false, "Dòng ma trận không tồn tại.");

            await _repository.XoaAsync(maTran);

            return (true, "Xóa dòng ma trận thành công.");
        }
    }
}
