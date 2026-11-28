using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;
using QLyDeThi.BLL.Settings;
using QLyDeThi.DAL.Entities;
using QLyDeThi.DAL.Repositories;

namespace QLyDeThi.BLL.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _settings;
        private readonly NhatKyGuiMailRepository _repository;
        private readonly ILogger<EmailService> _logger;

        public EmailService(
            IOptions<EmailSettings> options,
            NhatKyGuiMailRepository repository,
            ILogger<EmailService> logger)
        {
            _settings = options.Value;
            _repository = repository;
            _logger = logger;
        }

        public async Task SendEmailAsync(
            string recipientEmail,
            string subject,
            string htmlBody,
            string? plainTextBody = null,
            CancellationToken cancellationToken = default,
            int? nguoiDungId = null,
            string loaiEmail = "Khac")
        {
            var nhatKy = new Nhatkyguimail
            {
                NguoiDungId = nguoiDungId,
                EmailNguoiNhan = recipientEmail,
                LoaiEmail = loaiEmail,
                TieuDe = subject,
                ThoiGianGui = DateTime.Now,
                ThanhCong = false
            };

            try
            {
                if (string.IsNullOrWhiteSpace(recipientEmail))
                    throw new ArgumentException(
                        "Email người nhận không được để trống.");

                if (string.IsNullOrWhiteSpace(_settings.SmtpHost) ||
                    string.IsNullOrWhiteSpace(_settings.SenderEmail) ||
                    string.IsNullOrWhiteSpace(_settings.Username) ||
                    string.IsNullOrWhiteSpace(_settings.Password))
                {
                    throw new InvalidOperationException(
                        "Cấu hình SMTP chưa đầy đủ. Hãy kiểm tra User Secrets.");
                }

                var message = new MimeMessage();

                message.From.Add(new MailboxAddress(
                    _settings.SenderName,
                    _settings.SenderEmail));

                message.To.Add(MailboxAddress.Parse(recipientEmail));
                message.Subject = subject;

                var bodyBuilder = new BodyBuilder
                {
                    HtmlBody = htmlBody,
                    TextBody = plainTextBody
                };

                message.Body = bodyBuilder.ToMessageBody();

                using var client = new SmtpClient();

                await client.ConnectAsync(
                    _settings.SmtpHost,
                    _settings.SmtpPort,
                    SecureSocketOptions.StartTls,
                    cancellationToken);

                await client.AuthenticateAsync(
                    _settings.Username,
                    _settings.Password,
                    cancellationToken);

                await client.SendAsync(
                    message,
                    cancellationToken);

                await client.DisconnectAsync(
                    true,
                    cancellationToken);

                nhatKy.ThanhCong = true;

                _logger.LogInformation(
                    "Gửi email thành công đến {Email}",
                    recipientEmail);
            }
            catch (Exception ex)
            {
                nhatKy.ThanhCong = false;
                nhatKy.ThongBaoLoi = ex.Message.Length > 500
                    ? ex.Message[..500]
                    : ex.Message;

                _logger.LogError(
                    ex,
                    "Gửi email thất bại đến {Email}",
                    recipientEmail);

                throw;
            }
            finally
            {
                try
                {
                    await _repository.ThemAsync(nhatKy);

                    _logger.LogInformation(
                        "Đã lưu nhật ký email đến {Email}",
                        recipientEmail);
                }
                catch (Exception logException)
                {
                    _logger.LogError(
                        logException,
                        "Không thể lưu nhật ký email đến {Email}",
                        recipientEmail);
                }
            }
        }
    }
}