
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.ComponentModel.DataAnnotations;

using QLyDeThi.BLL.Services;

namespace QLyDeThi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "QuanTriVien")]
    public class EmailTestController : ControllerBase
    {
        private readonly IEmailService _emailService;
        private readonly ILogger<EmailTestController> _logger;

        public EmailTestController(
            IEmailService emailService,
            ILogger<EmailTestController> logger)
        {
            _emailService = emailService;
            _logger = logger;
        }

        [HttpPost("gui")]
        public async Task<IActionResult> GuiEmail(
            [FromQuery]
            [Required]
            [EmailAddress]
            string email,
            CancellationToken cancellationToken)
        {
            try
            {
                await _emailService.SendEmailAsync(
                    email,
                    "Kiểm tra hệ thống gửi email - QLyDeThi",
                    """
                    <div style="font-family: Arial, sans-serif; padding: 20px;">
                        <h2 style="color: #16a34a;">
                            Gửi email thành công!
                        </h2>

                        <p>Xin chào,</p>

                        <p>
                            Đây là email kiểm tra chức năng gửi email
                            của hệ thống QLyDeThi.
                        </p>

                        <p>
                            Gmail SMTP và MailKit đã hoạt động.
                        </p>

                        <hr />

                        <p style="color: #888; font-size: 13px;">
                            Email tự động từ hệ thống QLyDeThi.
                        </p>
                    </div>
                    """,
                    "Gửi email thành công! Gmail SMTP và MailKit đã hoạt động.",
                    cancellationToken
                );

                return Ok(new
                {
                    success = true,
                    message = "Email đã được gửi thành công.",
                    recipient = email
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(
                    ex,
                    "Lỗi gửi email kiểm tra đến {Email}",
                    email
                );

                return StatusCode(500, new
                {
                    success = false,
                    message = "Không thể gửi email. Vui lòng kiểm tra cấu hình SMTP và nhật ký lỗi của máy chủ."
                });
            }
        }
    }
}
