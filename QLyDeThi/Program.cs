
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

// 4. Đăng ký Service (BLL)
builder.Services.AddScoped<KiemTraService>();

// 5. Đăng ký Controller và OpenAPI
builder.Services.AddControllers();
builder.Services.AddOpenApi();

var app = builder.Build();

// 6. Cấu hình HTTP pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

app.Run();
