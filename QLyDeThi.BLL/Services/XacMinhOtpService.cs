
using QLyDeThi.DAL.Entities;
using QLyDeThi.DAL.Repositories;
using QLyDeThi.DTO.NguoiDung;

namespace QLyDeThi.BLL.Services
{
    public class XacMinhOtpService
    {
        private readonly NguoiDungRepository _nguoiDungRepository;
        private readonly XacMinhOtpRepository _otpRepository;
        private readonly IEmailService _emailService;

        private const int ThoiGianOtpPhut = 10;
        private const int SoLanNhapSaiToiDa = 5;

        private const string ThongBaoYeuCauOtp =
            "Nếu email tồn tại trong hệ thống, mã OTP sẽ được gửi đến email của bạn.";

        public XacMinhOtpService(
            NguoiDungRepository nguoiDungRepository,
            XacMinhOtpRepository otpRepository,
            IEmailService emailService)
        {
            _nguoiDungRepository = nguoiDungRepository;
            _otpRepository = otpRepository;
            _emailService = emailService;
        }

        // Yêu cầu gửi mã OTP quên mật khẩu.
        public async Task<(bool ThanhCong, string ThongBao)> YeuCauOtpQuenMatKhauAsync(
            YeuCauOtpQuenMatKhauDTO dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email))
            {
                return (false, "Vui lòng nhập địa chỉ email.");
            }

            string email = dto.Email.Trim();

            var nguoiDung = await _nguoiDungRepository
                .LayTheoEmailAsync(email);

            // Không tiết lộ email có tồn tại hay không.
            if (nguoiDung == null || nguoiDung.HoatDong != true)
            {
                return (true, ThongBaoYeuCauOtp);
            }

            // Vô hiệu hóa các OTP cũ.
            await _otpRepository.VoHieuHoaOtpCuAsync(nguoiDung.Id);

            // Sinh mã OTP ngẫu nhiên gồm 6 chữ số.
            string maOtp = Random.Shared
                .Next(0, 1000000)
                .ToString("D6");

            // Chỉ lưu mã OTP đã mã hóa.
            string maOtpHash = BCrypt.Net.BCrypt.HashPassword(maOtp);

            var otp = new Xacminhotp
            {
                NguoiDungId = nguoiDung.Id,
                EmailNguoiNhan = email,
                MaOtpHash = maOtpHash,
                ThoiGianHetHan = DateTime.Now.AddMinutes(ThoiGianOtpPhut),
                SoLanNhapSai = 0,
                DaSuDung = false,
                ThoiGianTao = DateTime.Now
            };

            await _otpRepository.ThemAsync(otp);

            string tieuDe = "Mã OTP đặt lại mật khẩu";

            string noiDungHtml = $@"
                <div style='font-family:Arial,sans-serif;max-width:600px;margin:auto;'>
                    <h2>Yêu cầu đặt lại mật khẩu</h2>
                    <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
                    <p>Mã OTP xác minh của bạn là:</p>
                    <div style='font-size:32px;font-weight:bold;letter-spacing:8px;
                                padding:15px;background:#f3f4f6;text-align:center;'>
                        {maOtp}
                    </div>
                    <p>Mã OTP có hiệu lực trong <strong>10 phút</strong>.</p>
                    <p>Bạn chỉ được nhập sai tối đa 5 lần.</p>
                    <p>Nếu không phải bạn thực hiện yêu cầu này, vui lòng bỏ qua email.</p>
                </div>";

            string noiDungVanBan =
                $"Mã OTP đặt lại mật khẩu của bạn là: {maOtp}. " +
                "Mã có hiệu lực trong 10 phút và tối đa 5 lần nhập sai.";

            try
            {
                await _emailService.SendEmailAsync(
                    recipientEmail: email,
                    subject: tieuDe,
                    htmlBody: noiDungHtml,
                    plainTextBody: noiDungVanBan,
                    nguoiDungId: nguoiDung.Id,
                    loaiEmail: "QuenMatKhau"
                );
            }
            catch
            {
                // Vô hiệu hóa OTP nếu gửi email thất bại.
                otp.DaSuDung = true;
                otp.ThoiGianSuDung = DateTime.Now;

                await _otpRepository.CapNhatAsync(otp);
            }

            return (true, ThongBaoYeuCauOtp);
        }

        // Xác minh OTP và đặt lại mật khẩu.
        public async Task<(bool ThanhCong, string ThongBao)> DatLaiMatKhauAsync(
            DatLaiMatKhauDTO dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) ||
                string.IsNullOrWhiteSpace(dto.MaOtp) ||
                string.IsNullOrWhiteSpace(dto.MatKhauMoi) ||
                string.IsNullOrWhiteSpace(dto.XacNhanMatKhauMoi))
            {
                return (false, "Vui lòng nhập đầy đủ thông tin.");
            }

            if (dto.MaOtp.Length != 6 ||
                !dto.MaOtp.All(char.IsDigit))
            {
                return (false, "Mã OTP phải gồm 6 chữ số.");
            }

            if (dto.MatKhauMoi.Length < 8)
            {
                return (false, "Mật khẩu mới phải có ít nhất 8 ký tự.");
            }

            if (dto.MatKhauMoi != dto.XacNhanMatKhauMoi)
            {
                return (false, "Xác nhận mật khẩu không khớp.");
            }

            string email = dto.Email.Trim();

            var nguoiDung = await _nguoiDungRepository
                .LayTheoEmailAsync(email);

            if (nguoiDung == null || nguoiDung.HoatDong != true)
            {
                return (false, "Thông tin xác minh không hợp lệ.");
            }

            var otp = await _otpRepository
                .LayOtpMoiNhatAsync(nguoiDung.Id);

            if (otp == null || otp.DaSuDung)
            {
                return (false, "Mã OTP không hợp lệ hoặc đã được sử dụng.");
            }

            if (otp.SoLanNhapSai >= SoLanNhapSaiToiDa)
            {
                otp.DaSuDung = true;
                otp.ThoiGianSuDung = DateTime.Now;

                await _otpRepository.CapNhatAsync(otp);

                return (false, "Bạn đã nhập sai OTP quá số lần cho phép. Vui lòng yêu cầu mã mới.");
            }

            if (DateTime.Now > otp.ThoiGianHetHan)
            {
                otp.DaSuDung = true;
                otp.ThoiGianSuDung = DateTime.Now;

                await _otpRepository.CapNhatAsync(otp);

                return (false, "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
            }

            // Kiểm tra mã OTP bằng BCrypt.
            bool otpHopLe = BCrypt.Net.BCrypt.Verify(
                dto.MaOtp,
                otp.MaOtpHash
            );

            if (!otpHopLe)
            {
                otp.SoLanNhapSai++;

                if (otp.SoLanNhapSai >= SoLanNhapSaiToiDa)
                {
                    otp.DaSuDung = true;
                    otp.ThoiGianSuDung = DateTime.Now;
                }

                await _otpRepository.CapNhatAsync(otp);

                int soLanConLai =
                    SoLanNhapSaiToiDa - otp.SoLanNhapSai;

                if (otp.DaSuDung)
                {
                    return (false, "Bạn đã nhập sai OTP 5 lần. Vui lòng yêu cầu mã mới.");
                }

                return (false, $"Mã OTP không chính xác. Bạn còn {soLanConLai} lần thử.");
            }

            // Đánh dấu OTP đã sử dụng trước khi cập nhật mật khẩu.
            otp.DaSuDung = true;
            otp.ThoiGianSuDung = DateTime.Now;

            await _otpRepository.CapNhatAsync(otp);

            // Cập nhật mật khẩu mới bằng BCrypt.
            nguoiDung.MatKhauMaHoa =
                BCrypt.Net.BCrypt.HashPassword(dto.MatKhauMoi);

            nguoiDung.BatDoiMatKhau = false;

            await _nguoiDungRepository.CapNhatAsync(nguoiDung);

            return (true, "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.");
        }
    }
}
