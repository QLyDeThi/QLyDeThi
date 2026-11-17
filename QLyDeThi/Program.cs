
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Data;
using QLyDeThi.DAL.Repositories;
using QLyDeThi.BLL.Services;

var builder = WebApplication.CreateBuilder(args);

// 1. Đọc chuỗi kết nối MySQL
var connectionString = builder.Configuration
    .GetConnectionString("MySqlConnection");

// 2. Đăng ký DbContext
builder.Services.AddDbContext<QuanLyCauHoiContext>(options =>
    options.UseMySQL(connectionString!));

// 3. Đăng ký Repository (DAL)
builder.Services.AddScoped<KiemTraRepository>();
builder.Services.AddScoped<NguoiDungRepository>();

// 4. Đăng ký Service (BLL)
builder.Services.AddScoped<KiemTraService>();
builder.Services.AddScoped<NguoiDungService>();

// 5. Đăng ký Controller và Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// 6. Cấu hình Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
