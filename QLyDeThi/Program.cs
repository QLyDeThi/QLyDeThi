using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

using QLyDeThi.BLL.Services;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Repositories;

using System.Text;

var builder = WebApplication.CreateBuilder(args);

// 1. Đọc chuỗi kết nối MySQL
var connectionString = builder.Configuration
    .GetConnectionString("MySqlConnection");

// 2. Đăng ký DbContext
builder.Services.AddDbContext<QuanLyCauHoiContext>(options =>
    options.UseMySQL(connectionString!));

// 3. Đăng ký Repository
builder.Services.AddScoped<KiemTraRepository>();
builder.Services.AddScoped<NguoiDungRepository>();
builder.Services.AddScoped<MonHocRepository>();
builder.Services.AddScoped<PhanCongMonHocRepository>();
builder.Services.AddScoped<ChuongRepository>();
builder.Services.AddScoped<CauHoiRepository>();
builder.Services.AddScoped<DethiRepository>();
builder.Services.AddScoped<DapAnRepository>();

// 4. Đăng ký Services
builder.Services.AddScoped<KiemTraService>();
builder.Services.AddScoped<NguoiDungService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<MonHocService>();
builder.Services.AddScoped<PhanCongMonHocService>();
builder.Services.AddScoped<ChuongService>();
builder.Services.AddScoped<CauHoiService>();
builder.Services.AddScoped<DethiService>();
builder.Services.AddScoped<DapAnService>();

// 5. Xác thực: COOKIE (mặc định, cho giao diện web) + JWT (giữ lại)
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

builder.Services.AddAuthorization();

// 6. Đăng ký Controller
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// 7. Khởi tạo ứng dụng
var app = builder.Build();

// 8. Middleware
app.UseHttpsRedirection();

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

// 9. Ánh xạ API Controller
app.MapControllers();

// 10. Chạy ứng dụng
app.Run();