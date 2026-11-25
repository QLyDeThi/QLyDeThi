
namespace QLyDeThi.BLL.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(
            string recipientEmail,
            string subject,
            string htmlBody,
            string? plainTextBody = null,
            CancellationToken cancellationToken = default,
            int? nguoiDungId = null,
            string loaiEmail = "Khac"
        );
    }
}
