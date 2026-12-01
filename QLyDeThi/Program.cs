
using System;
using System.Text;
using System.Threading.Tasks;

using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

using QLyDeThi.BLL.Services;
using QLyDeThi.BLL.Settings;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Repositories;

var builder = WebApplication.CreateBuilder(args);

// 1. Đọc cấu hình Email SMTP từ User Secrets
builder.Services.Configure<EmailSettings>(
    builder.Configuration.GetSection("EmailSettings")
);

// 2. Đọc chuỗi kết nối MySQL
var connectionString = builder.Configuration
    .GetConnectionString("MySqlConnection");

// 3. Đăng ký DbContext
builder.Services.AddDbContext<QuanLyCauHoiContext>(options =>
    options.UseMySQL(connectionString!)
);

// 4. Đăng ký Repository
builder.Services.AddScoped<KiemTraRepository>();
builder.Services.AddScoped<NguoiDungRepository>();
builder.Services.AddScoped<MonHocRepository>();
builder.Services.AddScoped<PhanCongMonHocRepository>();
builder.Services.AddScoped<ChuongRepository>();
builder.Services.AddScoped<CauHoiRepository>();
builder.Services.AddScoped<DethiRepository>();
builder.Services.AddScoped<DapAnRepository>();
builder.Services.AddScoped<MaTranDeRepository>();
builder.Services.AddScoped<NhatKyGuiMailRepository>();
builder.Services.AddScoped<XacMinhOtpRepository>();

// 5. Đăng ký Services
builder.Services.AddScoped<KiemTraService>();
builder.Services.AddScoped<NguoiDungService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<MonHocService>();
builder.Services.AddScoped<PhanCongMonHocService>();
builder.Services.AddScoped<ChuongService>();
builder.Services.AddScoped<CauHoiService>();
builder.Services.AddScoped<DethiService>();
builder.Services.AddScoped<DapAnService>();
builder.Services.AddScoped<MaTranDeService>();
builder.Services.AddScoped<DethiExportService>();
builder.Services.AddScoped<XacMinhOtpService>();

// 6. Đăng ký Email Service
builder.Services.AddScoped<IEmailService, EmailService>();

// 7. Cấu hình xác thực Cookie và JWT
var jwtKey = builder.Configuration["Jwt:Key"]!;
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services
    .AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
    .AddCookie(options =>
    {
        options.Cookie.Name = "QLyDeThi.Auth";
        options.Cookie.HttpOnly = true;
        options.ExpireTimeSpan = TimeSpan.FromHours(8);
        options.SlidingExpiration = true;

        // API trả mã lỗi thay vì chuyển hướng sang trang đăng nhập
        options.Events.OnRedirectToLogin = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };

        options.Events.OnRedirectToAccessDenied = ctx =>
        {
            ctx.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
    })
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtIssuer,
            ValidAudience = jwtAudience,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtKey)
            ),
            ClockSkew = TimeSpan.Zero
        };
    });

// 8. Đăng ký Controller và Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen(options =>
{
    // Khai báo xác thực JWT Bearer
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Description = "Nhập JWT Token vào đây.",
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header
    });

    // Đăng ký yêu cầu xác thực JWT
    options.AddSecurityRequirement(document =>
        new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = []
        }
    );
});

// 9. Khởi tạo ứng dụng
var app = builder.Build();

// 10. Cấu hình Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 11. Cấu hình Middleware cơ bản
app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        if (app.Environment.IsDevelopment())
            ctx.Context.Response.Headers.CacheControl = "no-cache, no-store, must-revalidate";
    }
});

// 12. Xác thực người dùng
app.UseAuthentication();

// 13. Kiểm tra người dùng có bắt buộc đổi mật khẩu lần đầu không
app.Use(async (HttpContext context, RequestDelegate next) =>
{
    if (context.User.Identity?.IsAuthenticated == true)
    {
        // Chuẩn hóa đường dẫn API
        string path = context.Request.Path.Value?.TrimEnd('/')
            ?? string.Empty;

        // Các API được phép truy cập khi bắt buộc đổi mật khẩu
        bool duocPhepTruyCap =
            path.Equals("/api/auth/change-password", StringComparison.OrdinalIgnoreCase) ||
            path.Equals("/api/auth/logout", StringComparison.OrdinalIgnoreCase) ||
            path.Equals("/api/auth/me", StringComparison.OrdinalIgnoreCase) ||
            path.Equals("/api/auth/forgot-password", StringComparison.OrdinalIgnoreCase) ||
            path.Equals("/api/auth/reset-password", StringComparison.OrdinalIgnoreCase) ||
            path.Equals("/api/auth/login", StringComparison.OrdinalIgnoreCase);

        if (!duocPhepTruyCap)
        {
            // Lấy ID người dùng từ Cookie hoặc JWT
            var idClaim = context.User.FindFirst(
                System.Security.Claims.ClaimTypes.NameIdentifier
            )?.Value;

            if (!int.TryParse(idClaim, out int nguoiDungId))
            {
                context.Response.StatusCode =
                    StatusCodes.Status401Unauthorized;
                return;
            }

            // Tạo scope để truy vấn Database
            using var scope = context.RequestServices.CreateScope();

            var repository = scope.ServiceProvider
                .GetRequiredService<NguoiDungRepository>();

            var nguoiDung = await repository.LayTheoIdAsync(nguoiDungId);

            // Kiểm tra tài khoản tồn tại và đang hoạt động
            if (nguoiDung == null || nguoiDung.HoatDong != true)
            {
                context.Response.StatusCode =
                    StatusCodes.Status401Unauthorized;
                return;
            }

            // Kiểm tra trạng thái bắt buộc đổi mật khẩu
            if (nguoiDung.BatDoiMatKhau == true)
            {
                context.Response.StatusCode =
                    StatusCodes.Status403Forbidden;

                await context.Response.WriteAsJsonAsync(new
                {
                    thanhCong = false,
                    batDoiMatKhau = true,
                    thongBao = "Bạn phải đổi mật khẩu trước khi sử dụng hệ thống!"
                });

                return;
            }
        }
    }

    await next(context);
});

// 14. Phân quyền truy cập
app.UseAuthorization();

// 15. Ánh xạ API Controller
app.MapControllers();

// 16. Khởi chạy ứng dụng
app.Run();