 using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using QLyDeThi.BLL.Services;
using QLyDeThi.BLL.Settings;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Repositories;


using System.Text;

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
    options.UseMySQL(connectionString!));

// 3. Đăng ký Repository
// 4. Repository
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
builder.Services.AddScoped<XacMinhOtpService>();

// 4. Đăng ký Services
// 5. Services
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

// 6. Đăng ký Email Service
builder.Services.AddScoped<IEmailService, EmailService>();

// 5. Xác thực: COOKIE (mặc định, cho giao diện web) + JWT (giữ lại)
// 7. Cấu hình xác thực JWT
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
                Encoding.UTF8.GetBytes(jwtKey)),
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// 7. Khởi tạo ứng dụng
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
        });
});


var app = builder.Build();
// 8. Middleware
// 8. Cấu hình Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 9. Cấu hình Middleware
// 8. Cấu hình Middleware
app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles();


app.UseAuthentication();

// Kiểm tra người dùng có bắt buộc đổi mật khẩu lần đầu không.
app.Use(async (context, next) =>
{
    if (context.User.Identity?.IsAuthenticated == true)
    {
        string? path = context.Request.Path.Value;

        bool duocPhepTruyCap =
            path == "/api/auth/change-password" ||
            path == "/api/auth/logout" ||
            path == "/api/auth/me" ||
            path == "/api/auth/forgot-password" ||
            path == "/api/auth/reset-password";

        if (!duocPhepTruyCap)
        {
            var idClaim = context.User.FindFirst(
                System.Security.Claims.ClaimTypes.NameIdentifier
            )?.Value;

            if (!int.TryParse(idClaim, out int nguoiDungId))
            {
                context.Response.StatusCode =
                    StatusCodes.Status401Unauthorized;
                return;
            }

            using var scope = context.RequestServices.CreateScope();

            var repository = scope.ServiceProvider
                .GetRequiredService<NguoiDungRepository>();

            var nguoiDung = await repository.LayTheoIdAsync(nguoiDungId);

            if (nguoiDung == null || nguoiDung.HoatDong != true)
            {
                context.Response.StatusCode =
                    StatusCodes.Status401Unauthorized;
                return;
            }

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

    await next();
});

app.UseAuthorization();
// 9. Ánh xạ API Controller
// 10. Ánh xạ Controller
// 9. Ánh xạ Controller
app.MapControllers();

// 10. Chạy ứng dụng
app.Run();