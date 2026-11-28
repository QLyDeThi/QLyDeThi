
using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using QLyDeThi.DAL.Repositories;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

// Đặt bí danh để tránh trùng tên giữa OpenXML và QuestPDF
using WordDocument = DocumentFormat.OpenXml.Wordprocessing.Document;
using WordPageSize = DocumentFormat.OpenXml.Wordprocessing.PageSize;
using PdfDocument = QuestPDF.Fluent.Document;

namespace QLyDeThi.BLL.Services
{
    public class DethiExportService
    {
        private readonly DethiRepository _repository;

        public DethiExportService(DethiRepository repository)
        {
            _repository = repository;
        }

        // =====================================================
        // 1. XUẤT ĐỀ THI WORD
        // =====================================================
        public async Task<(bool ThanhCong, string ThongBao, byte[]? DuLieu)>
            XuatWordAsync(int deThiId, string vaiTro)
        {
            // Kiểm tra quyền
            if (vaiTro != "BoKhaoThi")
                return (false, "Chỉ Bộ khảo thí được phép xuất đề thi.", null);

            // Lấy dữ liệu đề thi
            var deThi = await _repository.LayDuLieuXuatDeThiAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.", null);

            // Chỉ xuất đề đã duyệt
            if (deThi.TrangThai != "Approved")
                return (false, "Chỉ được xuất đề thi đã được duyệt.", null);

            if (!deThi.Cauhoidethis.Any())
                return (false, "Đề thi chưa có câu hỏi.", null);

            var danhSachCauHoi = deThi.Cauhoidethis
                .OrderBy(x => x.ThuTu)
                .ToList();

            using var stream = new MemoryStream();

            using (var document = WordprocessingDocument.Create(
                stream,
                WordprocessingDocumentType.Document,
                true))
            {
                var mainPart = document.AddMainDocumentPart();

                mainPart.Document = new WordDocument(new Body());

                var body = mainPart.Document.Body!;

                // Tiêu đề trường
                ThemDoan(body,
                    "TRƯỜNG: ................................................",
                    true, 13, JustificationValues.Center);

                ThemDoan(body,
                    "ĐỀ KIỂM TRA / ĐỀ THI",
                    true, 16, JustificationValues.Center);

                ThemDoan(body,
                    deThi.TieuDe,
                    true, 15, JustificationValues.Center);

                ThemDoan(body,
                    $"Môn học: {deThi.MonHoc.TenMon}",
                    false, 13, JustificationValues.Center);

                ThemDoan(body,
                    $"Thời gian làm bài: {deThi.ThoiGianLam} phút    " +
                    $"Tổng điểm: {deThi.TongDiem}",
                    false, 13, JustificationValues.Center);

                ThemDoan(body, "", false, 13);

                // Thông tin thí sinh
                ThemDoan(body,
                    "Họ và tên thí sinh: ............................................................",
                    false, 13);

                ThemDoan(body,
                    "Mã học sinh/sinh viên: ....................................    Lớp: ................",
                    false, 13);

                ThemDoan(body,
                    "Phòng thi: ............................    Ngày thi: ....../....../..........",
                    false, 13);

                ThemDoan(body,
                    "Họ và tên cán bộ coi thi: ........................................................",
                    false, 13);

                ThemDoan(body, "", false, 13);

                // Khu vực chấm điểm
                ThemDoan(body,
                    "Điểm: ............................    Lời phê: ........................................",
                    false, 13);

                // Chỉ hiện số tờ nếu đề có câu tự luận
                bool coTuLuan = danhSachCauHoi.Any(x =>
                    x.CauHoi.LoaiCauHoi == "Essay");

                if (coTuLuan)
                {
                    ThemDoan(body,
                        "Số tờ: ............................",
                        false, 13);
                }

                ThemDoan(body, "", false, 13);

                // Nội dung câu hỏi
                foreach (var item in danhSachCauHoi)
                {
                    var cauHoi = item.CauHoi;

                    ThemDoan(body,
                        $"Câu {item.ThuTu}. ({item.Diem} điểm) {cauHoi.NoiDung}",
                        true, 13);

                    // Câu trắc nghiệm
                    if (cauHoi.LoaiCauHoi == "MultipleChoice")
                    {
                        var danhSachDapAn = cauHoi.Dapans
                            .OrderBy(x => x.Id)
                            .ToList();

                        for (int i = 0; i < danhSachDapAn.Count; i++)
                        {
                            char kyTu = (char)('A' + i);

                            ThemDoan(body,
                                $"{kyTu}. {danhSachDapAn[i].NoiDung}",
                                false, 13);
                        }
                    }
                    // Câu tự luận
                    else if (cauHoi.LoaiCauHoi == "Essay")
                    {
                        // Số dòng = số tiêu chí đáp án + 1
                        int soDong = cauHoi.Dapans.Count + 1;

                        for (int i = 0; i < soDong; i++)
                        {
                            ThemDoan(body,
                                "................................................................................................",
                                false, 13);
                        }
                    }

                    ThemDoan(body, "", false, 13);
                }

                // Thiết lập khổ giấy A4 và lề trang
                var sectionProperties = new SectionProperties(
                    new WordPageSize
                    {
                        Width = 11906,
                        Height = 16838
                    },
                    new PageMargin
                    {
                        Top = 1134,
                        Bottom = 1134,
                        Left = 1701,
                        Right = 1134,
                        Header = 567,
                        Footer = 567,
                        Gutter = 0
                    });

                body.Append(sectionProperties);

                mainPart.Document.Save();
            }

            return (
                true,
                "Xuất đề thi Word thành công.",
                stream.ToArray());
        }

        // =====================================================
        // 2. XUẤT ĐỀ THI PDF
        // =====================================================
        public async Task<(bool ThanhCong, string ThongBao, byte[]? DuLieu)>
            XuatPdfAsync(int deThiId, string vaiTro)
        {
            // Kiểm tra quyền
            if (vaiTro != "BoKhaoThi")
                return (false, "Chỉ Bộ khảo thí được phép xuất đề thi.", null);

            // Lấy dữ liệu đề thi
            var deThi = await _repository.LayDuLieuXuatDeThiAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.", null);

            // Chỉ xuất đề đã duyệt
            if (deThi.TrangThai != "Approved")
                return (false, "Chỉ được xuất đề thi đã được duyệt.", null);

            if (!deThi.Cauhoidethis.Any())
                return (false, "Đề thi chưa có câu hỏi.", null);

            // Cấu hình giấy phép QuestPDF
            QuestPDF.Settings.License = LicenseType.Community;

            // Cho phép QuestPDF sử dụng font được cài trên Windows
            QuestPDF.Settings.UseSystemFonts = true;
            var danhSachCauHoi = deThi.Cauhoidethis
                .OrderBy(x => x.ThuTu)
                .ToList();

            bool coTuLuan = danhSachCauHoi.Any(x =>
                x.CauHoi.LoaiCauHoi == "Essay");

            // Tạo tài liệu PDF
            var pdf = PdfDocument.Create(document =>
            {
                document.Page(page =>
                {
                    // Khổ A4
                    page.Size(PageSizes.A4);

                    // Lề trang
                    page.MarginTop(2, Unit.Centimetre);
                    page.MarginBottom(2, Unit.Centimetre);
                    page.MarginLeft(3, Unit.Centimetre);
                    page.MarginRight(2, Unit.Centimetre);

                    // Font mặc định
                    page.DefaultTextStyle(x =>
                        x.FontFamily("Times New Roman")
                         .FontSize(13));

                    page.Content().Column(column =>
                    {
                        column.Spacing(5);

                        // Tiêu đề trường
                        column.Item()
                            .AlignCenter()
                            .Text("TRƯỜNG: ................................................")
                            .FontSize(13);

                        column.Item()
                            .AlignCenter()
                            .Text("ĐỀ KIỂM TRA / ĐỀ THI")
                            .Bold()
                            .FontSize(16);

                        column.Item()
                            .AlignCenter()
                            .Text(deThi.TieuDe)
                            .Bold()
                            .FontSize(15);

                        column.Item()
                            .AlignCenter()
                            .Text($"Môn học: {deThi.MonHoc.TenMon}");

                        column.Item()
                            .AlignCenter()
                            .Text(
                                $"Thời gian làm bài: {deThi.ThoiGianLam} phút    " +
                                $"Tổng điểm: {deThi.TongDiem}");

                        column.Item().PaddingVertical(5);

                        // Thông tin thí sinh
                        column.Item().Text(
                            "Họ và tên thí sinh: ............................................................");

                        column.Item().Text(
                            "Mã học sinh/sinh viên: ....................................    Lớp: ................");

                        column.Item().Text(
                            "Phòng thi: ............................    Ngày thi: ....../....../..........");

                        column.Item().Text(
                            "Họ và tên cán bộ coi thi: ........................................................");

                        column.Item().PaddingVertical(5);

                        // Khu vực chấm điểm
                        column.Item().Text(
                            "Điểm: ............................    Lời phê: ........................................");

                        if (coTuLuan)
                        {
                            column.Item().Text("Số tờ: ............................");
                        }

                        column.Item().PaddingVertical(5);

                        // Nội dung câu hỏi
                        foreach (var item in danhSachCauHoi)
                        {
                            var cauHoi = item.CauHoi;

                            column.Item()
                                .Text($"Câu {item.ThuTu}. ({item.Diem} điểm) {cauHoi.NoiDung}")
                                .Bold();

                            // Câu trắc nghiệm
                            if (cauHoi.LoaiCauHoi == "MultipleChoice")
                            {
                                var danhSachDapAn = cauHoi.Dapans
                                    .OrderBy(x => x.Id)
                                    .ToList();

                                for (int i = 0; i < danhSachDapAn.Count; i++)
                                {
                                    char kyTu = (char)('A' + i);

                                    column.Item()
                                        .PaddingLeft(15)
                                        .Text($"{kyTu}. {danhSachDapAn[i].NoiDung}");
                                }
                            }
                            // Câu tự luận
                            else if (cauHoi.LoaiCauHoi == "Essay")
                            {
                                // Số dòng = số tiêu chí đáp án + 1
                                int soDong = cauHoi.Dapans.Count + 1;

                                for (int i = 0; i < soDong; i++)
                                {
                                    column.Item().Text(
                                        "................................................................................................");
                                }
                            }

                            column.Item().PaddingBottom(8);
                        }
                    });
                });
            });

            byte[] duLieuPdf = pdf.GeneratePdf();

            return (
                true,
                "Xuất đề thi PDF thành công.",
                duLieuPdf);
        }


        // =====================================================
        // 4. XUẤT ĐÁP ÁN ĐỀ THI PDF
        // =====================================================
        public async Task<(bool ThanhCong, string ThongBao, byte[]? DuLieu)>
            XuatDapAnPdfAsync(int deThiId, string vaiTro)
        {
            // Kiểm tra quyền
            if (vaiTro != "BoKhaoThi")
                return (false, "Chỉ Bộ khảo thí được phép xuất đáp án.", null);

            // Lấy dữ liệu đề thi
            var deThi = await _repository.LayDuLieuXuatDeThiAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.", null);

            // Chỉ xuất đáp án của đề đã duyệt
            if (deThi.TrangThai != "Approved")
                return (false, "Chỉ được xuất đáp án của đề thi đã được duyệt.", null);

            if (!deThi.Cauhoidethis.Any())
                return (false, "Đề thi chưa có câu hỏi.", null);

            // Cấu hình QuestPDF
            QuestPDF.Settings.License = LicenseType.Community;
            QuestPDF.Settings.UseSystemFonts = true;

            var danhSachCauHoi = deThi.Cauhoidethis
                .OrderBy(x => x.ThuTu)
                .ToList();

            var pdf = PdfDocument.Create(document =>
            {
                document.Page(page =>
                {
                    page.Size(PageSizes.A4);

                    page.MarginTop(2, Unit.Centimetre);
                    page.MarginBottom(2, Unit.Centimetre);
                    page.MarginLeft(3, Unit.Centimetre);
                    page.MarginRight(2, Unit.Centimetre);

                    page.DefaultTextStyle(x =>
                        x.FontFamily("Times New Roman")
                         .FontSize(13));

                    page.Content().Column(column =>
                    {
                        column.Spacing(5);

                        // Tiêu đề
                        column.Item()
                            .AlignCenter()
                            .Text("TRƯỜNG: ................................................");

                        column.Item()
                            .AlignCenter()
                            .Text("ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM")
                            .Bold()
                            .FontSize(16);

                        column.Item()
                            .AlignCenter()
                            .Text(deThi.TieuDe)
                            .Bold()
                            .FontSize(15);

                        column.Item()
                            .AlignCenter()
                            .Text($"Môn học: {deThi.MonHoc.TenMon}");

                        column.Item()
                            .AlignCenter()
                            .Text(
                                $"Thời gian làm bài: {deThi.ThoiGianLam} phút    " +
                                $"Tổng điểm: {deThi.TongDiem}");

                        column.Item().PaddingVertical(5);

                        // Đáp án từng câu
                        foreach (var item in danhSachCauHoi)
                        {
                            var cauHoi = item.CauHoi;

                            column.Item()
                                .Text($"Câu {item.ThuTu}. ({item.Diem} điểm)")
                                .Bold();

                            // Đáp án trắc nghiệm
                            if (cauHoi.LoaiCauHoi == "MultipleChoice")
                            {
                                var danhSachDapAn = cauHoi.Dapans
                                    .OrderBy(x => x.Id)
                                    .ToList();

                                bool coDapAnDung = false;

                                for (int i = 0; i < danhSachDapAn.Count; i++)
                                {
                                    var dapAn = danhSachDapAn[i];

                                    if (dapAn.LaDapAnDung)
                                    {
                                        char kyTu = (char)('A' + i);

                                        column.Item()
                                            .Text($"Đáp án đúng: {kyTu}. {dapAn.NoiDung}");

                                        coDapAnDung = true;
                                    }
                                }

                                if (!coDapAnDung)
                                {
                                    column.Item()
                                        .Text("Chưa thiết lập đáp án đúng.");
                                }
                            }
                            // Hướng dẫn chấm tự luận
                            else if (cauHoi.LoaiCauHoi == "Essay")
                            {
                                var danhSachTieuChi = cauHoi.Dapans
                                    .OrderBy(x => x.Id)
                                    .ToList();

                                if (danhSachTieuChi.Any())
                                {
                                    column.Item()
                                        .Text("Hướng dẫn chấm:")
                                        .Bold();

                                    for (int i = 0; i < danhSachTieuChi.Count; i++)
                                    {
                                        var tieuChi = danhSachTieuChi[i];

                                        column.Item().Text(
                                            $"Ý {i + 1}: {tieuChi.NoiDung} " +
                                            $"({tieuChi.Diem} điểm)");
                                    }
                                }
                                else
                                {
                                    column.Item()
                                        .Text("Chưa thiết lập hướng dẫn chấm.");
                                }
                            }

                            column.Item().PaddingBottom(8);
                        }
                    });
                });
            });

            byte[] duLieuPdf = pdf.GeneratePdf();

            return (
                true,
                "Xuất đáp án PDF thành công.",
                duLieuPdf);
        }


        // =====================================================
        // 3. HÀM HỖ TRỢ TẠO ĐOẠN VĂN BẢN WORD
        // =====================================================
        private void ThemDoan(
            Body body,
            string noiDung,
            bool inDam,
            int coChu,
            JustificationValues? canLe = null)
        {
            var runProperties = new RunProperties(
                new RunFonts
                {
                    Ascii = "Times New Roman",
                    HighAnsi = "Times New Roman",
                    EastAsia = "Times New Roman"
                },
                new FontSize
                {
                    Val = (coChu * 2).ToString()
                });

            if (inDam)
            {
                runProperties.Append(new Bold());
            }

            var run = new Run(
                runProperties,
                new Text(noiDung)
                {
                    Space = SpaceProcessingModeValues.Preserve
                });

            var paragraphProperties = new ParagraphProperties(
                new SpacingBetweenLines
                {
                    After = "80",
                    Line = "300",
                    LineRule = LineSpacingRuleValues.Auto
                });

            if (canLe != null)
            {
                paragraphProperties.Append(
                    new Justification
                    {
                        Val = canLe
                    });
            }

            var paragraph = new Paragraph(
                paragraphProperties,
                run);

            body.Append(paragraph);
        }


        // =====================================================
        // 3. XUẤT ĐÁP ÁN ĐỀ THI WORD
        // =====================================================
        public async Task<(bool ThanhCong, string ThongBao, byte[]? DuLieu)>
            XuatDapAnWordAsync(int deThiId, string vaiTro)
        {
            // Kiểm tra quyền
            if (vaiTro != "BoKhaoThi")
                return (false, "Chỉ Bộ khảo thí được phép xuất đáp án.", null);

            // Lấy dữ liệu đề thi
            var deThi = await _repository.LayDuLieuXuatDeThiAsync(deThiId);

            if (deThi == null)
                return (false, "Không tìm thấy đề thi.", null);

            // Chỉ xuất đáp án của đề đã duyệt
            if (deThi.TrangThai != "Approved")
                return (false, "Chỉ được xuất đáp án của đề thi đã được duyệt.", null);

            if (!deThi.Cauhoidethis.Any())
                return (false, "Đề thi chưa có câu hỏi.", null);

            var danhSachCauHoi = deThi.Cauhoidethis
                .OrderBy(x => x.ThuTu)
                .ToList();

            using var stream = new MemoryStream();

            using (var document = WordprocessingDocument.Create(
                stream,
                WordprocessingDocumentType.Document,
                true))
            {
                var mainPart = document.AddMainDocumentPart();

                mainPart.Document = new WordDocument(new Body());

                var body = mainPart.Document.Body!;

                // Tiêu đề
                ThemDoan(body,
                    "TRƯỜNG: ................................................",
                    true, 13, JustificationValues.Center);

                ThemDoan(body,
                    "ĐÁP ÁN VÀ HƯỚNG DẪN CHẤM",
                    true, 16, JustificationValues.Center);

                ThemDoan(body,
                    deThi.TieuDe,
                    true, 15, JustificationValues.Center);

                ThemDoan(body,
                    $"Môn học: {deThi.MonHoc.TenMon}",
                    false, 13, JustificationValues.Center);

                ThemDoan(body,
                    $"Thời gian làm bài: {deThi.ThoiGianLam} phút    " +
                    $"Tổng điểm: {deThi.TongDiem}",
                    false, 13, JustificationValues.Center);

                ThemDoan(body, "", false, 13);

                // Nội dung đáp án từng câu
                foreach (var item in danhSachCauHoi)
                {
                    var cauHoi = item.CauHoi;

                    ThemDoan(body,
                        $"Câu {item.ThuTu}. ({item.Diem} điểm)",
                        true, 13);

                    // Đáp án câu trắc nghiệm
                    if (cauHoi.LoaiCauHoi == "MultipleChoice")
                    {
                        var danhSachDapAn = cauHoi.Dapans
                            .OrderBy(x => x.Id)
                            .ToList();

                        bool coDapAnDung = false;

                        for (int i = 0; i < danhSachDapAn.Count; i++)
                        {
                            var dapAn = danhSachDapAn[i];

                            if (dapAn.LaDapAnDung)
                            {
                                char kyTu = (char)('A' + i);

                                ThemDoan(body,
                                    $"Đáp án đúng: {kyTu}. {dapAn.NoiDung}",
                                    false, 13);

                                coDapAnDung = true;
                            }
                        }

                        if (!coDapAnDung)
                        {
                            ThemDoan(body,
                                "Chưa thiết lập đáp án đúng.",
                                false, 13);
                        }
                    }
                    // Hướng dẫn chấm câu tự luận
                    else if (cauHoi.LoaiCauHoi == "Essay")
                    {
                        var danhSachTieuChi = cauHoi.Dapans
                            .OrderBy(x => x.Id)
                            .ToList();

                        if (danhSachTieuChi.Any())
                        {
                            ThemDoan(body,
                                "Hướng dẫn chấm:",
                                true, 13);

                            for (int i = 0; i < danhSachTieuChi.Count; i++)
                            {
                                var tieuChi = danhSachTieuChi[i];

                                ThemDoan(body,
                                    $"Ý {i + 1}: {tieuChi.NoiDung} " +
                                    $"({tieuChi.Diem} điểm)",
                                    false, 13);
                            }
                        }
                        else
                        {
                            ThemDoan(body,
                                "Chưa thiết lập hướng dẫn chấm.",
                                false, 13);
                        }
                    }

                    ThemDoan(body, "", false, 13);
                }

                // Thiết lập trang A4
                var sectionProperties = new SectionProperties(
                    new WordPageSize
                    {
                        Width = 11906,
                        Height = 16838
                    },
                    new PageMargin
                    {
                        Top = 1134,
                        Bottom = 1134,
                        Left = 1701,
                        Right = 1134,
                        Header = 567,
                        Footer = 567,
                        Gutter = 0
                    });

                body.Append(sectionProperties);

                mainPart.Document.Save();
            }

            return (
                true,
                "Xuất đáp án Word thành công.",
                stream.ToArray());
        }

    }
}
