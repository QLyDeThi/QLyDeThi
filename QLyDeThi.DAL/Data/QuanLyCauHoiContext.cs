
using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;
using QLyDeThi.DAL.Entities;

namespace QLyDeThi.DAL.Data;

public partial class QuanLyCauHoiContext : DbContext
{
    public QuanLyCauHoiContext(DbContextOptions<QuanLyCauHoiContext> options)
        : base(options)
    {
    }

    public virtual DbSet<Cauhoi> Cauhois { get; set; }

    public virtual DbSet<Cauhoidethi> Cauhoidethis { get; set; }

    public virtual DbSet<Chuong> Chuongs { get; set; }

    public virtual DbSet<Dapan> Dapans { get; set; }

    public virtual DbSet<Dethi> Dethis { get; set; }

    public virtual DbSet<Matrande> Matrandes { get; set; }

    public virtual DbSet<Monhoc> Monhocs { get; set; }

    public virtual DbSet<Nguoidung> Nguoidungs { get; set; }

    public virtual DbSet<Nhatkyguimail> Nhatkyguimails { get; set; }

    public virtual DbSet<Xacminhotp> Xacminhopts { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Cauhoi>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("cauhoi");

            entity.HasIndex(e => new { e.ChuongId, e.MonHocId }, "FK_CauHoi_Chuong");

            entity.HasIndex(e => e.NguoiTaoId, "FK_CauHoi_NguoiTao");

            entity.HasIndex(e => new { e.MonHocId, e.ChuongId, e.LoaiCauHoi, e.DoKho }, "IX_CauHoi_TimKiem");

            entity.Property(e => e.DapAnMau).HasColumnType("text");
            entity.Property(e => e.LoaiCauHoi).HasMaxLength(20);
            entity.Property(e => e.NoiDung).HasColumnType("text");

            entity.HasOne(d => d.NguoiTao).WithMany(p => p.Cauhois)
                .HasForeignKey(d => d.NguoiTaoId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_CauHoi_NguoiTao");

            entity.HasOne(d => d.Chuong).WithMany(p => p.Cauhois)
                .HasPrincipalKey(p => new { p.Id, p.MonHocId })
                .HasForeignKey(d => new { d.ChuongId, d.MonHocId })
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_CauHoi_Chuong");
        });

        modelBuilder.Entity<Cauhoidethi>(entity =>
        {
            entity.HasKey(e => new { e.DeThiId, e.CauHoiId }).HasName("PRIMARY");

            entity.ToTable("cauhoidethi");

            entity.HasIndex(e => e.CauHoiId, "FK_CHDT_CauHoi");

            entity.Property(e => e.Diem).HasPrecision(4, 2);

            entity.HasOne(d => d.CauHoi).WithMany(p => p.Cauhoidethis)
                .HasForeignKey(d => d.CauHoiId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_CHDT_CauHoi");

            entity.HasOne(d => d.DeThi).WithMany(p => p.Cauhoidethis)
                .HasForeignKey(d => d.DeThiId)
                .HasConstraintName("FK_CHDT_DeThi");
        });

        modelBuilder.Entity<Chuong>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("chuong");

            entity.HasIndex(e => new { e.Id, e.MonHocId }, "UQ_Chuong_Id_Mon").IsUnique();

            entity.HasIndex(e => new { e.MonHocId, e.TenChuong }, "UQ_Chuong_Mon_Ten").IsUnique();

            entity.Property(e => e.TenChuong).HasMaxLength(150);
            entity.Property(e => e.ThuTu).HasDefaultValueSql("'1'");

            entity.HasOne(d => d.MonHoc).WithMany(p => p.Chuongs)
                .HasForeignKey(d => d.MonHocId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Chuong_MonHoc");
        });

        modelBuilder.Entity<Dapan>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("dapan");

            entity.HasIndex(e => e.CauHoiId, "FK_DapAn_CauHoi");

            entity.Property(e => e.NoiDung).HasColumnType("text");

            entity.HasOne(d => d.CauHoi).WithMany(p => p.Dapans)
                .HasForeignKey(d => d.CauHoiId)
                .HasConstraintName("FK_DapAn_CauHoi");
        });

        modelBuilder.Entity<Dethi>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("dethi");

            entity.HasIndex(e => e.MonHocId, "FK_DeThi_MonHoc");

            entity.HasIndex(e => e.NguoiDuyetId, "FK_DeThi_NguoiDuyet");

            entity.HasIndex(e => e.NguoiTaoId, "FK_DeThi_NguoiTao");

            entity.Property(e => e.CachTao).HasMaxLength(20);
            entity.Property(e => e.LyDoTuChoi).HasMaxLength(500);
            entity.Property(e => e.NgayDuyet).HasColumnType("datetime");

            entity.Property(e => e.NgayTao)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");

            entity.Property(e => e.TieuDe).HasMaxLength(200);
            entity.Property(e => e.TongDiem).HasPrecision(5, 2);

            entity.Property(e => e.TrangThai)
                .HasMaxLength(20)
                .HasDefaultValueSql("'Draft'");

            entity.HasOne(d => d.MonHoc).WithMany(p => p.Dethis)
                .HasForeignKey(d => d.MonHocId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_DeThi_MonHoc");

            entity.HasOne(d => d.NguoiDuyet).WithMany(p => p.DethiNguoiDuyets)
                .HasForeignKey(d => d.NguoiDuyetId)
                .HasConstraintName("FK_DeThi_NguoiDuyet");

            entity.HasOne(d => d.NguoiTao).WithMany(p => p.DethiNguoiTaos)
                .HasForeignKey(d => d.NguoiTaoId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_DeThi_NguoiTao");
        });

        modelBuilder.Entity<Matrande>(entity =>
        {
            entity.HasKey(e => new { e.DeThiId, e.ChuongId, e.LoaiCauHoi, e.DoKho }).HasName("PRIMARY");

            entity.ToTable("matrande");

            entity.HasIndex(e => e.ChuongId, "FK_MaTran_Chuong");

            entity.Property(e => e.LoaiCauHoi).HasMaxLength(20);
            entity.Property(e => e.DiemMoiCau).HasPrecision(4, 2);

            entity.HasOne(d => d.Chuong).WithMany(p => p.Matrandes)
                .HasForeignKey(d => d.ChuongId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_MaTran_Chuong");

            entity.HasOne(d => d.DeThi).WithMany(p => p.Matrandes)
                .HasForeignKey(d => d.DeThiId)
                .HasConstraintName("FK_MaTran_DeThi");
        });

        modelBuilder.Entity<Monhoc>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("monhoc");

            entity.HasIndex(e => e.MaMon, "MaMon").IsUnique();

            entity.HasIndex(e => e.TenMon, "TenMon").IsUnique();

            entity.Property(e => e.HoatDong)
                .IsRequired()
                .HasDefaultValueSql("'1'");

            entity.Property(e => e.MaMon).HasMaxLength(20);
            entity.Property(e => e.TenMon).HasMaxLength(100);
        });

        modelBuilder.Entity<Nguoidung>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("nguoidung");

            entity.HasIndex(e => e.Email, "Email").IsUnique();
            entity.HasIndex(e => e.MaNguoiDung, "MaNguoiDung").IsUnique();
            entity.HasIndex(e => e.TenDangNhap, "TenDangNhap").IsUnique();

            entity.Property(e => e.BatDoiMatKhau)
                .IsRequired()
                .HasDefaultValueSql("'1'");

            entity.Property(e => e.Email).HasMaxLength(150);
            entity.Property(e => e.HoTen).HasMaxLength(100);

            entity.Property(e => e.HoatDong)
                .IsRequired()
                .HasDefaultValueSql("'1'");

            entity.Property(e => e.MaNguoiDung).HasMaxLength(30);
            entity.Property(e => e.MatKhauMaHoa).HasMaxLength(255);

            entity.Property(e => e.NgayTao)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");

            entity.Property(e => e.SoDienThoai).HasMaxLength(20);
            entity.Property(e => e.TenDangNhap).HasMaxLength(50);
            entity.Property(e => e.VaiTro).HasMaxLength(20);

            entity.HasMany(d => d.MonHocs).WithMany(p => p.NguoiDungs)
                .UsingEntity<Dictionary<string, object>>(
                    "Phancongmonhoc",
                    r => r.HasOne<Monhoc>().WithMany()
                        .HasForeignKey("MonHocId")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK_PC_MonHoc"),
                    l => l.HasOne<Nguoidung>().WithMany()
                        .HasForeignKey("NguoiDungId")
                        .OnDelete(DeleteBehavior.ClientSetNull)
                        .HasConstraintName("FK_PC_NguoiDung"),
                    j =>
                    {
                        j.HasKey("NguoiDungId", "MonHocId").HasName("PRIMARY");
                        j.ToTable("phancongmonhoc");
                        j.HasIndex(new[] { "MonHocId" }, "FK_PC_MonHoc");
                    });
        });

        modelBuilder.Entity<Nhatkyguimail>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("nhatkyguimail");

            entity.HasIndex(e => e.NguoiDungId, "FK_NKGM_NguoiDung");

            entity.Property(e => e.EmailNguoiNhan)
                .HasMaxLength(150);

            entity.Property(e => e.LoaiEmail)
                .IsRequired()
                .HasMaxLength(50)
                .HasDefaultValueSql("'Khac'");

            entity.Property(e => e.TieuDe)
                .HasMaxLength(255);

            entity.Property(e => e.ThoiGianGui)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");

            entity.Property(e => e.ThongBaoLoi)
                .HasMaxLength(500);

            entity.HasOne(d => d.NguoiDung)
                .WithMany(p => p.Nhatkyguimails)
                .HasForeignKey(d => d.NguoiDungId)
                .IsRequired(false)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_NKGM_NguoiDung");
        });

        modelBuilder.Entity<Xacminhotp>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("PRIMARY");

            entity.ToTable("xacminhotp");

            entity.HasIndex(e => e.NguoiDungId, "IX_XacMinhOTP_NguoiDungId");
            entity.HasIndex(e => e.ThoiGianHetHan, "IX_XacMinhOTP_ThoiGianHetHan");

            entity.Property(e => e.EmailNguoiNhan)
                .HasMaxLength(150)
                .IsRequired();

            entity.Property(e => e.MaOtpHash)
                .HasMaxLength(255)
                .IsRequired();

            entity.Property(e => e.ThoiGianHetHan)
                .HasColumnType("datetime");

            entity.Property(e => e.SoLanNhapSai)
                .HasDefaultValue((byte)0);

            entity.Property(e => e.DaSuDung)
                .HasDefaultValue(false);

            entity.Property(e => e.ThoiGianTao)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("datetime");

            entity.Property(e => e.ThoiGianSuDung)
                .HasColumnType("datetime");

            entity.HasOne(d => d.NguoiDung)
                .WithMany()
                .HasForeignKey(d => d.NguoiDungId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("FK_XacMinhOTP_NguoiDung");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
