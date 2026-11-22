
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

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

// 3. Repository
builder.Services.AddScoped<KiemTraRepository>();
builder.Services.AddScoped<NguoiDungRepository>();
builder.Services.AddScoped<MonHocRepository>();
builder.Services.AddScoped<PhanCongMonHocRepository>();
builder.Services.AddScoped<ChuongRepository>();
builder.Services.AddScoped<CauHoiRepository>();
<<<<<<< HEAD
builder.Services.AddScoped<DethiRepository>();
=======
builder.Services.AddScoped<DapAnRepository>();
>>>>>>> 2295a73ac9d7cfe33a698a778479b152f35abf4c
builder.Services.AddScoped<DapAnRepository>();

// 4. Services
builder.Services.AddScoped<KiemTraService>();
builder.Services.AddScoped<NguoiDungService>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<MonHocService>();
builder.Services.AddScoped<PhanCongMonHocService>();
builder.Services.AddScoped<ChuongService>();
builder.Services.AddScoped<CauHoiService>();
<<<<<<< HEAD
builder.Services.AddScoped<DethiService>();
=======
builder.Services.AddScoped<DapAnService>();
>>>>>>> 2295a73ac9d7cfe33a698a778479b152f35abf4c
builder.Services.AddScoped<DapAnService>();

// 5. Cấu hình xác thực JWT
var jwtKey = builder.Configuration["Jwt:Key"]!;
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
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

// 7. Cấu hình Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// 8. Cấu hình Middleware
app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

// 9. Ánh xạ Controller
app.MapControllers();

app.Run();
