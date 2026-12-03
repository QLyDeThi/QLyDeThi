-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.4.11 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.21.0.7344
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for quanlycauhoi
CREATE DATABASE IF NOT EXISTS `quanlycauhoi` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `quanlycauhoi`;

-- Dumping structure for table quanlycauhoi.cauhoi
CREATE TABLE IF NOT EXISTS `cauhoi` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `MonHocId` int NOT NULL,
  `ChuongId` int NOT NULL,
  `LoaiCauHoi` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `NoiDung` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `DoKho` tinyint NOT NULL,
  `DapAnMau` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  `NguoiTaoId` int NOT NULL,
  `DaAn` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`Id`),
  KEY `FK_CauHoi_Chuong` (`ChuongId`,`MonHocId`),
  KEY `FK_CauHoi_NguoiTao` (`NguoiTaoId`),
  KEY `IX_CauHoi_TimKiem` (`MonHocId`,`ChuongId`,`LoaiCauHoi`,`DoKho`),
  CONSTRAINT `FK_CauHoi_Chuong` FOREIGN KEY (`ChuongId`, `MonHocId`) REFERENCES `chuong` (`Id`, `MonHocId`),
  CONSTRAINT `FK_CauHoi_NguoiTao` FOREIGN KEY (`NguoiTaoId`) REFERENCES `nguoidung` (`Id`),
  CONSTRAINT `CK_CauHoi_DoKho` CHECK ((`DoKho` between 1 and 3)),
  CONSTRAINT `CK_CauHoi_Loai` CHECK ((`LoaiCauHoi` in (_utf8mb4'MultipleChoice',_utf8mb4'Essay')))
) ENGINE=InnoDB AUTO_INCREMENT=67 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.cauhoi: ~3 rows (approximately)
INSERT INTO `cauhoi` (`Id`, `MonHocId`, `ChuongId`, `LoaiCauHoi`, `NoiDung`, `DoKho`, `DapAnMau`, `NguoiTaoId`, `DaAn`) VALUES
	(1, 1, 1, 'MultipleChoice', 'Từ khóa nào dùng để tạo đối tượng trong C#?', 1, NULL, 2, 0),
	(2, 1, 2, 'MultipleChoice', 'Từ khóa nào cho phép ghi đè phương thức ở lớp cha?', 2, NULL, 2, 0),
	(3, 1, 2, 'Essay', 'Trình bày khái niệm đa hình và cho ví dụ.', 3, 'Nêu định nghĩa (1đ), ví dụ có mã (1đ), phân tích (1đ).', 2, 0),
	(4, 1, 1, 'Essay', 'Hay trinh bay khai niem lop va doi tuong trong lap trinh huong doi tuong. Lay mot vi du minh hoa trong thuc te.', 1, 'Can neu duoc lop la khuon mau mo ta thuoc tinh va hanh vi; doi tuong la the hien cu the cua lop; co vi du phu hop.', 7, 0),
	(5, 1, 1, 'Essay', 'Trinh bay vai tro cua phuong thuc khoi tao trong C#. Phan biet phuong thuc khoi tao mac dinh va phuong thuc khoi tao co tham so.', 2, 'Can neu vai tro khoi tao trang thai ban dau; constructor mac dinh khong co tham so; constructor co tham so nhan du lieu de khoi tao doi tuong.', 7, 0),
	(6, 1, 1, 'Essay', 'Cho vi du ve hai bien cung tham chieu den mot doi tuong. Phan tich ket qua khi thay doi thuoc tinh cua doi tuong thong qua mot trong hai bien va giai thich nguyen nhan.', 3, 'Can giai thich bien doi tuong luu tham chieu; hai bien co the cung tro den mot doi tuong; thay doi thong qua mot bien se duoc quan sat khi truy cap qua bien con lai.', 7, 0),
	(7, 1, 1, 'MultipleChoice', 'Trong lap trinh huong doi tuong, lop (class) duoc hieu la gi?', 1, NULL, 7, 0),
	(8, 1, 1, 'MultipleChoice', 'Doi tuong (object) duoc tao ra tu lop trong C# bang tu khoa nao?', 1, NULL, 7, 0),
	(9, 1, 1, 'MultipleChoice', 'Phuong thuc khoi tao (constructor) trong C# co dac diem nao?', 2, NULL, 7, 0),
	(10, 1, 1, 'MultipleChoice', 'Tong dung cua tu khoa this trong mot phuong thuc cua lop la gi?', 2, NULL, 7, 0),
	(11, 1, 1, 'MultipleChoice', 'Thanh phan nao cua lop dung de luu tru trang thai cua doi tuong?', 2, NULL, 7, 0),
	(12, 1, 1, 'MultipleChoice', 'Cho lop SinhVien co hai thuoc tinh MaSV va HoTen. Khi tao hai doi tuong sv1 va sv2 tu lop nay, dieu gi dung?', 3, NULL, 7, 0),
	(13, 1, 1, 'MultipleChoice', 'Trong C#, neu hai bien doi tuong cung tham chieu den mot doi tuong trong bo nho, khi thay doi thuoc tinh qua bien thu nhat thi dieu gi xay ra?', 3, NULL, 7, 0),
	(14, 1, 1, 'MultipleChoice', 'Xet doan code: SinhVien a = new SinhVien(); SinhVien b = a; b.HoTen = "An"; Gia tri a.HoTen sau lenh tren la gi?', 3, NULL, 7, 0),
	(19, 1, 2, 'Essay', 'Hay trinh bay khai niem ke thua trong lap trinh huong doi tuong va neu mot loi ich cua ke thua.', 1, 'Can neu lop Con ke thua thanh phan duoc phep truy cap tu lop Cha va loi ich tai su dung ma nguon.', 7, 0),
	(20, 1, 2, 'Essay', 'Phan biet override va overload trong C#. Neu vai tro cua moi cach trong lap trinh huong doi tuong.', 2, 'Can phan biet override la dinh nghia lai phuong thuc ao ke thua; overload la nhieu phuong thuc cung ten nhung khac danh sach tham so.', 7, 0),
	(21, 1, 2, 'MultipleChoice', 'Trong lap trinh huong doi tuong, ke thua la gi?', 1, NULL, 7, 0),
	(22, 1, 2, 'MultipleChoice', 'Tu khoa nao trong C# duoc dung de khai bao mot lop ke thua lop khac?', 1, NULL, 7, 0),
	(23, 1, 2, 'MultipleChoice', 'Khi lop Con ke thua lop Cha, lop Con co the su dung thanh phan nao cua lop Cha?', 2, NULL, 7, 0),
	(24, 1, 2, 'MultipleChoice', 'Trong C#, tu khoa virtual duoc su dung voi muc dich gi?', 2, NULL, 7, 0),
	(25, 1, 2, 'MultipleChoice', 'Khi mot phuong thuc duoc override trong lop Con, phuong thuc nao duoc goi khi tham chieu kieu lop Cha tro den doi tuong lop Con?', 3, NULL, 7, 0),
	(26, 1, 2, 'MultipleChoice', 'Trong C#, neu lop Cha khai bao mot phuong thuc abstract thi lop Con khong truu tuong phai lam gi?', 3, NULL, 7, 0),
	(27, 1, 2, 'MultipleChoice', 'Dac diem nao the hien tinh da hinh trong lap trinh huong doi tuong?', 3, NULL, 7, 0),
	(34, 1, 2, 'MultipleChoice', 'Tu khoa nao trong C# dung de goi constructor cua lop cha tu constructor cua lop con?', 1, NULL, 7, 0),
	(35, 1, 12, 'MultipleChoice', 'Trong lập trình hướng đối tượng, tính đóng gói (Encapsulation) có mục đích chính là gì?', 1, NULL, 7, 0),
	(36, 1, 12, 'MultipleChoice', 'Từ khóa nào trong C# thường được sử dụng để giới hạn quyền truy cập thành viên chỉ trong nội bộ lớp?', 1, NULL, 7, 0),
	(37, 1, 12, 'MultipleChoice', 'Từ khóa nào cho phép truy cập thành viên từ mọi nơi có thể nhìn thấy lớp?', 1, NULL, 7, 0),
	(38, 1, 12, 'MultipleChoice', 'Tại sao nên khai báo các thuộc tính của lớp là private và cung cấp phương thức getter, setter?', 2, NULL, 7, 0),
	(39, 1, 12, 'MultipleChoice', 'Từ khóa abstract trong C# được sử dụng để khai báo thành phần nào?', 2, NULL, 7, 0),
	(40, 1, 12, 'MultipleChoice', 'Đặc điểm nào sau đây đúng về một lớp trừu tượng (abstract class) trong C#?', 2, NULL, 7, 0),
	(41, 1, 12, 'MultipleChoice', 'Điều gì xảy ra nếu một lớp kế thừa lớp abstract nhưng không triển khai đầy đủ các phương thức abstract bắt buộc?', 3, NULL, 7, 0),
	(42, 1, 12, 'MultipleChoice', 'Trong C#, sự khác biệt quan trọng giữa interface và abstract class là gì?', 3, NULL, 7, 0),
	(43, 1, 12, 'MultipleChoice', 'Một lớp cần bảo vệ dữ liệu số dư tài khoản, không cho phép gán trực tiếp giá trị âm. Cách thiết kế nào thể hiện tính đóng gói tốt nhất?', 3, NULL, 7, 0),
	(44, 1, 12, 'Essay', 'Trình bày khái niệm tính đóng gói trong lập trình hướng đối tượng. Phân tích lợi ích của tính đóng gói và minh họa bằng ví dụ C#.', 1, 'Chấm điểm dựa trên: nêu đúng khái niệm đóng gói, giải thích việc bảo vệ dữ liệu và cung cấp ví dụ phù hợp.', 7, 0),
	(45, 1, 12, 'Essay', 'Phân tích vai trò của các phạm vi truy cập private, protected, internal và public trong C#. Cho ví dụ minh họa.', 2, 'Chấm điểm dựa trên: giải thích đúng phạm vi truy cập của từng từ khóa, phân biệt được chúng và có ví dụ minh họa.', 7, 0),
	(46, 1, 12, 'Essay', 'Thiết kế một hệ thống quản lý nhân viên sử dụng lớp trừu tượng. Hãy trình bày cách xây dựng lớp NhanVien trừu tượng và các lớp kế thừa để tính lương cho từng loại nhân viên.', 3, 'Chấm điểm dựa trên: thiết kế lớp trừu tượng hợp lý, sử dụng phương thức abstract, triển khai phương thức ở lớp con và giải thích được tính trừu tượng.', 7, 0),
	(50, 1, 13, 'MultipleChoice', 'Trong lập trình hướng đối tượng, kế thừa (Inheritance) là gì?', 1, NULL, 7, 0),
	(51, 1, 13, 'MultipleChoice', 'Từ khóa nào trong C# được sử dụng để khai báo lớp kế thừa từ một lớp khác?', 1, NULL, 7, 0),
	(52, 1, 13, 'MultipleChoice', 'Từ khóa nào được sử dụng để cho phép lớp con ghi đè phương thức của lớp cha?', 1, NULL, 7, 0),
	(53, 1, 13, 'MultipleChoice', 'Khi một lớp con kế thừa lớp cha trong C#, thành viên private của lớp cha có thể được truy cập trực tiếp từ lớp con không?', 2, NULL, 7, 0),
	(54, 1, 13, 'MultipleChoice', 'Để ghi đè một phương thức ảo của lớp cha trong C#, lớp con sử dụng từ khóa nào?', 2, NULL, 7, 0),
	(55, 1, 13, 'MultipleChoice', 'Tính đa hình trong lập trình hướng đối tượng cho phép điều gì?', 2, NULL, 7, 0),
	(56, 1, 13, 'MultipleChoice', 'Khi một phương thức virtual được ghi đè bằng override, phương thức nào được gọi khi tham chiếu lớp cha đang trỏ đến đối tượng lớp con?', 3, NULL, 7, 0),
	(57, 1, 13, 'MultipleChoice', 'Trong C#, nếu lớp con khai báo phương thức cùng tên với phương thức không virtual của lớp cha bằng từ khóa new, điều gì xảy ra?', 3, NULL, 7, 0),
	(58, 1, 13, 'MultipleChoice', 'Một hệ thống có lớp cơ sở HinhHoc và các lớp con HinhTron, HinhChuNhat. Cách nào thể hiện đa hình khi tính diện tích?', 3, NULL, 7, 0),
	(59, 1, 13, 'Essay', 'Trình bày khái niệm kế thừa trong lập trình hướng đối tượng và nêu lợi ích của việc sử dụng kế thừa. Minh họa bằng ví dụ C#.', 1, 'Chấm điểm dựa trên: nêu đúng khái niệm kế thừa, vai trò tái sử dụng mã nguồn và ví dụ lớp cha, lớp con.', 7, 0),
	(60, 1, 13, 'Essay', 'Phân biệt phương thức virtual, override và new trong C#. Cho ví dụ minh họa.', 2, 'Chấm điểm dựa trên: giải thích đúng chức năng từng từ khóa, phân biệt cơ chế ghi đè và che khuất phương thức, có ví dụ.', 7, 0),
	(61, 1, 13, 'Essay', 'Thiết kế hệ thống quản lý các loại nhân viên bằng tính kế thừa và đa hình. Trình bày lớp cơ sở, các lớp dẫn xuất và cách tính lương khác nhau cho từng loại nhân viên.', 3, 'Chấm điểm dựa trên: thiết kế lớp hợp lý, sử dụng kế thừa, phương thức virtual hoặc abstract, override và giải thích được cơ chế đa hình.', 7, 0),
	(65, 1, 1, 'MultipleChoice', 'Tính đóng gói là gì ?', 1, NULL, 7, 0),
	(66, 1, 1, 'Essay', 'bừa', 1, NULL, 7, 0);

-- Dumping structure for table quanlycauhoi.cauhoidethi
CREATE TABLE IF NOT EXISTS `cauhoidethi` (
  `DeThiId` int NOT NULL,
  `CauHoiId` int NOT NULL,
  `ThuTu` int NOT NULL,
  `Diem` decimal(4,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`DeThiId`,`CauHoiId`),
  KEY `FK_CHDT_CauHoi` (`CauHoiId`),
  CONSTRAINT `FK_CHDT_CauHoi` FOREIGN KEY (`CauHoiId`) REFERENCES `cauhoi` (`Id`),
  CONSTRAINT `FK_CHDT_DeThi` FOREIGN KEY (`DeThiId`) REFERENCES `dethi` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.cauhoidethi: ~2 rows (approximately)
INSERT INTO `cauhoidethi` (`DeThiId`, `CauHoiId`, `ThuTu`, `Diem`) VALUES
	(3, 1, 1, 5.00),
	(3, 2, 2, 5.00),
	(4, 1, 4, 1.42),
	(4, 4, 1, 1.42),
	(4, 5, 2, 1.42),
	(4, 6, 3, 1.42),
	(4, 7, 5, 1.42),
	(4, 12, 6, 1.42),
	(4, 13, 7, 1.48),
	(5, 1, 3, 1.00),
	(5, 6, 1, 4.00),
	(5, 7, 2, 1.00),
	(5, 8, 4, 1.00),
	(5, 9, 5, 1.00),
	(5, 10, 6, 1.00),
	(5, 11, 7, 1.00),
	(6, 27, 16, 6.25),
	(6, 34, 15, 6.25),
	(6, 35, 14, 6.25),
	(6, 36, 12, 6.25),
	(6, 37, 13, 6.25),
	(6, 38, 11, 6.25),
	(6, 39, 10, 6.25),
	(6, 40, 9, 6.25),
	(6, 41, 8, 6.25),
	(6, 42, 7, 6.25),
	(6, 43, 6, 6.25),
	(6, 44, 5, 6.25),
	(6, 45, 4, 6.25),
	(6, 46, 3, 6.25),
	(6, 50, 2, 6.25),
	(6, 51, 1, 6.25),
	(7, 2, 5, 1.00),
	(7, 3, 1, 4.00),
	(7, 21, 3, 1.00),
	(7, 22, 2, 1.00),
	(7, 23, 6, 1.00),
	(7, 24, 7, 1.00),
	(7, 34, 4, 1.00);

-- Dumping structure for table quanlycauhoi.chuong
CREATE TABLE IF NOT EXISTS `chuong` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `MonHocId` int NOT NULL,
  `TenChuong` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ThuTu` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`Id`),
  UNIQUE KEY `UQ_Chuong_Mon_Ten` (`MonHocId`,`TenChuong`),
  UNIQUE KEY `UQ_Chuong_Id_Mon` (`Id`,`MonHocId`),
  CONSTRAINT `FK_Chuong_MonHoc` FOREIGN KEY (`MonHocId`) REFERENCES `monhoc` (`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=39 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.chuong: ~24 rows (approximately)
INSERT INTO `chuong` (`Id`, `MonHocId`, `TenChuong`, `ThuTu`) VALUES
	(1, 1, 'Chương 1: Lớp và đối tượng', 1),
	(2, 1, 'Chương 2: Kế thừa và đa hình', 2),
	(3, 2, 'Chương 1: Mô hình quan hệ', 1),
	(5, 6, 'Chương 1: Tổng quan trí tuệ nhân tạo', 1),
	(6, 6, 'Chương 2: Tìm kiếm và giải quyết vấn đề', 2),
	(7, 6, 'Chương 3: Học máy cơ bản', 3),
	(8, 6, 'Chương 4: Mạng nơ-ron và ứng dụng', 4),
	(12, 1, 'Chương 3: Đóng gói và trừu tượng hóa', 3),
	(13, 1, 'Chương 4: Quan hệ giữa các lớp', 4),
	(15, 2, 'Chương 2: SQL và truy vấn dữ liệu', 2),
	(16, 2, 'Chương 3: Chuẩn hóa cơ sở dữ liệu', 3),
	(17, 2, 'Chương 4: Giao dịch và toàn vẹn dữ liệu', 4),
	(18, 3, 'Chương 1: Cơ bản về C sharp', 1),
	(19, 3, 'Chương 2: Cấu trúc điều khiển và mảng', 2),
	(20, 3, 'Chương 3: Hàm và xử lý ngoại lệ', 3),
	(21, 3, 'Chương 4: Lập trình hướng đối tượng trong C sharp', 4),
	(25, 4, 'Chương 1: Tổng quan công nghệ phần mềm', 1),
	(26, 4, 'Chương 2: Phân tích yêu cầu phần mềm', 2),
	(27, 4, 'Chương 3: Thiết kế và kiến trúc phần mềm', 3),
	(28, 4, 'Chương 4: Kiểm thử và bảo trì phần mềm', 4),
	(32, 5, 'Chương 1: Hàm số và giới hạn', 1),
	(33, 5, 'Chương 2: Đạo hàm và ứng dụng', 2),
	(34, 5, 'Chương 3: Tích phân', 3),
	(35, 5, 'Chương 4: Chuỗi và xấp xỉ', 4);

-- Dumping structure for table quanlycauhoi.dapan
CREATE TABLE IF NOT EXISTS `dapan` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `CauHoiId` int NOT NULL,
  `NoiDung` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `LaDapAnDung` tinyint(1) NOT NULL DEFAULT '0',
  `Diem` decimal(5,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`Id`),
  KEY `FK_DapAn_CauHoi` (`CauHoiId`),
  CONSTRAINT `FK_DapAn_CauHoi` FOREIGN KEY (`CauHoiId`) REFERENCES `cauhoi` (`Id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=240 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.dapan: ~8 rows (approximately)
INSERT INTO `dapan` (`Id`, `CauHoiId`, `NoiDung`, `LaDapAnDung`, `Diem`) VALUES
	(1, 1, 'new', 1, 0.00),
	(2, 1, 'create', 0, 0.00),
	(3, 1, 'make', 0, 0.00),
	(4, 1, 'object', 0, 0.00),
	(5, 2, 'virtual', 0, 0.00),
	(6, 2, 'override', 1, 0.00),
	(7, 2, 'sealed', 0, 0.00),
	(8, 2, 'static', 0, 0.00),
	(9, 7, 'Mot khuon mau mo ta thuoc tinh va hanh vi cua cac doi tuong.', 1, 0.00),
	(10, 7, 'Mot bien dung de luu tru duy nhat mot so nguyen.', 0, 0.00),
	(11, 7, 'Mot vong lap dung de lap lai cau lenh.', 0, 0.00),
	(12, 7, 'Mot ham bat buoc phai tra ve gia tri.', 0, 0.00),
	(13, 8, 'new', 1, 0.00),
	(14, 8, 'class', 0, 0.00),
	(15, 8, 'using', 0, 0.00),
	(16, 8, 'namespace', 0, 0.00),
	(17, 9, 'Co ten trung voi ten lop va khong khai bao kieu tra ve.', 1, 0.00),
	(18, 9, 'Bat buoc phai co kieu tra ve void.', 0, 0.00),
	(19, 9, 'Chi duoc khai bao mot lan trong toan bo chuong trinh.', 0, 0.00),
	(20, 9, 'Luon phai la phuong thuc static.', 0, 0.00),
	(21, 10, 'Tham chieu den doi tuong hien tai dang goi phuong thuc.', 1, 0.00),
	(22, 10, 'Tao mot doi tuong moi tu lop hien tai.', 0, 0.00),
	(23, 10, 'Xoa doi tuong khoi bo nho.', 0, 0.00),
	(24, 10, 'Khai bao mot lop moi.', 0, 0.00),
	(25, 11, 'Thuoc tinh hoac truong du lieu (field).', 1, 0.00),
	(26, 11, 'Namespace.', 0, 0.00),
	(27, 11, 'Vong lap.', 0, 0.00),
	(28, 11, 'Lenh using.', 0, 0.00),
	(29, 12, 'Moi doi tuong co trang thai thuoc tinh rieng.', 1, 0.00),
	(30, 12, 'Hai doi tuong bat buoc dung chung mot bo gia tri.', 0, 0.00),
	(31, 12, 'Lop SinhVien chi tao duoc mot doi tuong.', 0, 0.00),
	(32, 12, 'Hai doi tuong la hai lop khac nhau.', 0, 0.00),
	(33, 13, 'Thay doi co the duoc quan sat qua ca hai bien.', 1, 0.00),
	(34, 13, 'Chi bien thu nhat nhan thay doi.', 0, 0.00),
	(35, 13, 'Bien thu hai tu dong tro thanh null.', 0, 0.00),
	(36, 13, 'Chuong trinh luon phat sinh loi bien dich.', 0, 0.00),
	(37, 14, 'An', 1, 0.00),
	(38, 14, 'Chuoi rong.', 0, 0.00),
	(39, 14, 'null', 0, 0.00),
	(40, 14, 'Gia tri khong the xac dinh.', 0, 0.00),
	(72, 21, 'Lop moi co the tiep nhan va mo rong thanh phan tu lop da co.', 1, 0.00),
	(73, 21, 'Mot doi tuong co the ton tai ma khong can lop.', 0, 0.00),
	(74, 21, 'Mot phuong thuc co the chay nhieu lan.', 0, 0.00),
	(75, 21, 'Mot bien co the luu nhieu kieu du lieu cung luc.', 0, 0.00),
	(76, 23, 'Cac thanh phan public va protected cua lop Cha, theo quy tac truy cap.', 1, 0.00),
	(77, 23, 'Tat ca thanh phan private cua lop Cha deu duoc truy cap truc tiep.', 0, 0.00),
	(78, 23, 'Chi cac bien static cua lop Cha.', 0, 0.00),
	(79, 23, 'Khong the su dung bat ky thanh phan nao cua lop Cha.', 0, 0.00),
	(80, 24, 'Cho phep phuong thuc duoc lop Con ghi de bang override.', 1, 0.00),
	(81, 24, 'Khai bao mot lop khong the tao doi tuong.', 0, 0.00),
	(82, 24, 'Xoa phuong thuc khoi lop Cha.', 0, 0.00),
	(83, 24, 'Bat buoc phuong thuc phai la static.', 0, 0.00),
	(84, 25, 'Phuong thuc override cua lop Con.', 1, 0.00),
	(85, 25, 'Phuong thuc cua lop Cha trong moi truong hop.', 0, 0.00),
	(86, 25, 'Phuong thuc duoc khai bao dau tien trong chuong trinh.', 0, 0.00),
	(87, 25, 'Khong co phuong thuc nao duoc goi.', 0, 0.00),
	(88, 26, 'Phai override va cung cap phan than cho phuong thuc do.', 1, 0.00),
	(89, 26, 'Xoa phuong thuc abstract khoi lop Cha.', 0, 0.00),
	(90, 26, 'Chuyen phuong thuc thanh private.', 0, 0.00),
	(91, 26, 'Khong can khai bao gi them.', 0, 0.00),
	(92, 27, 'Cung mot loi goi phuong thuc co the tao ra hanh vi khac nhau tuy doi tuong thuc te.', 1, 0.00),
	(93, 27, 'Moi lop chi duoc phep co mot phuong thuc.', 0, 0.00),
	(94, 27, 'Moi doi tuong bat buoc co cung gia tri thuoc tinh.', 0, 0.00),
	(95, 27, 'Tat ca phuong thuc deu phai la static.', 0, 0.00),
	(96, 22, ':', 0, 0.00),
	(97, 22, 'extends', 0, 0.00),
	(98, 22, ': (dau hai cham)', 1, 0.00),
	(99, 22, 'inherits', 0, 0.00),
	(103, 34, 'base', 1, 0.00),
	(104, 34, 'this', 0, 0.00),
	(105, 34, 'new', 0, 0.00),
	(106, 34, 'super', 0, 0.00),
	(110, 35, 'Che giấu dữ liệu và kiểm soát việc truy cập dữ liệu', 1, 0.00),
	(111, 35, 'Cho phép mọi lớp truy cập trực tiếp dữ liệu', 0, 0.00),
	(112, 35, 'Giúp chương trình không cần sử dụng đối tượng', 0, 0.00),
	(113, 35, 'Thay thế hoàn toàn tính kế thừa', 0, 0.00),
	(114, 36, 'private', 1, 0.00),
	(115, 36, 'public', 0, 0.00),
	(116, 36, 'protected', 0, 0.00),
	(117, 36, 'internal', 0, 0.00),
	(118, 37, 'public', 1, 0.00),
	(119, 37, 'private', 0, 0.00),
	(120, 37, 'protected', 0, 0.00),
	(121, 37, 'abstract', 0, 0.00),
	(122, 38, 'Để kiểm soát và kiểm tra dữ liệu trước khi cho phép thay đổi', 1, 0.00),
	(123, 38, 'Để mọi lớp có thể thay đổi dữ liệu tùy ý', 0, 0.00),
	(124, 38, 'Để loại bỏ hoàn toàn các phương thức của lớp', 0, 0.00),
	(125, 38, 'Để chương trình không cần khởi tạo đối tượng', 0, 0.00),
	(126, 39, 'Lớp hoặc phương thức trừu tượng', 1, 0.00),
	(127, 39, 'Một biến chỉ có giá trị số nguyên', 0, 0.00),
	(128, 39, 'Một phương thức luôn có thân hàm', 0, 0.00),
	(129, 39, 'Một đối tượng không thể kế thừa', 0, 0.00),
	(130, 40, 'Không thể khởi tạo trực tiếp đối tượng từ lớp trừu tượng', 1, 0.00),
	(131, 40, 'Không thể chứa phương thức có phần thân', 0, 0.00),
	(132, 40, 'Không thể có thuộc tính', 0, 0.00),
	(133, 40, 'Không thể được lớp khác kế thừa', 0, 0.00),
	(134, 41, 'Lớp đó phải được khai báo là abstract hoặc triển khai đầy đủ các phương thức abstract', 1, 0.00),
	(135, 41, 'Chương trình tự động tạo phần thân cho mọi phương thức', 0, 0.00),
	(136, 41, 'Các phương thức abstract tự động bị xóa', 0, 0.00),
	(137, 41, 'Lớp đó tự động trở thành interface', 0, 0.00),
	(138, 42, 'Một lớp có thể triển khai nhiều interface nhưng chỉ kế thừa trực tiếp một lớp', 1, 0.00),
	(139, 42, 'Interface luôn chứa constructor còn abstract class thì không', 0, 0.00),
	(140, 42, 'Abstract class không thể chứa phương thức có thân', 0, 0.00),
	(141, 42, 'Interface không thể được lớp triển khai', 0, 0.00),
	(142, 43, 'Đặt số dư là private và cung cấp phương thức nạp, rút tiền có kiểm tra điều kiện', 1, 0.00),
	(143, 43, 'Khai báo số dư là public để mọi nơi tự thay đổi', 0, 0.00),
	(144, 43, 'Xóa thuộc tính số dư khỏi lớp', 0, 0.00),
	(145, 43, 'Cho phép mọi phương thức gán số dư mà không kiểm tra', 0, 0.00),
	(173, 50, 'Khả năng một lớp nhận lại các thành viên từ lớp khác', 1, 0.00),
	(174, 50, 'Khả năng tạo nhiều cơ sở dữ liệu', 0, 0.00),
	(175, 50, 'Khả năng xóa các phương thức của lớp', 0, 0.00),
	(176, 50, 'Khả năng thay thế hoàn toàn đối tượng', 0, 0.00),
	(177, 51, ':', 1, 0.00),
	(178, 51, 'extends', 0, 0.00),
	(179, 51, 'inherits', 0, 0.00),
	(180, 51, 'implements', 0, 0.00),
	(181, 52, 'virtual', 1, 0.00),
	(182, 52, 'private', 0, 0.00),
	(183, 52, 'static', 0, 0.00),
	(184, 52, 'sealed', 0, 0.00),
	(185, 53, 'Không, thành viên private không thể được truy cập trực tiếp từ lớp con', 1, 0.00),
	(186, 53, 'Có, mọi thành viên đều được truy cập trực tiếp', 0, 0.00),
	(187, 53, 'Chỉ khi lớp con sử dụng từ khóa static', 0, 0.00),
	(188, 53, 'Chỉ khi lớp cha không có constructor', 0, 0.00),
	(189, 54, 'override', 1, 0.00),
	(190, 54, 'virtual', 0, 0.00),
	(191, 54, 'new', 0, 0.00),
	(192, 54, 'static', 0, 0.00),
	(193, 55, 'Một lời gọi phương thức có thể thực hiện hành vi khác nhau tùy đối tượng thực tế', 1, 0.00),
	(194, 55, 'Một lớp chỉ được tạo một đối tượng', 0, 0.00),
	(195, 55, 'Mọi phương thức phải có cùng nội dung', 0, 0.00),
	(196, 55, 'Ngăn lớp con kế thừa lớp cha', 0, 0.00),
	(197, 56, 'Phương thức override của lớp con', 1, 0.00),
	(198, 56, 'Luôn gọi phương thức của lớp cha', 0, 0.00),
	(199, 56, 'Không có phương thức nào được gọi', 0, 0.00),
	(200, 56, 'Chương trình tự động gọi constructor', 0, 0.00),
	(201, 57, 'Phương thức của lớp con che khuất phương thức cùng tên của lớp cha', 1, 0.00),
	(202, 57, 'Phương thức lớp cha bị xóa khỏi chương trình', 0, 0.00),
	(203, 57, 'Phương thức lớp cha tự động trở thành abstract', 0, 0.00),
	(204, 57, 'Chương trình không thể tạo đối tượng lớp con', 0, 0.00),
	(205, 58, 'Khai báo phương thức virtual hoặc abstract trong HinhHoc và override trong từng lớp con', 1, 0.00),
	(206, 58, 'Khai báo tất cả thuộc tính là public và không cần phương thức', 0, 0.00),
	(207, 58, 'Viết toàn bộ phép tính diện tích trong constructor lớp cha', 0, 0.00),
	(208, 58, 'Không sử dụng kế thừa giữa các lớp', 0, 0.00),
	(236, 65, 'bao gồm', 1, 0.00),
	(237, 65, 'tùy chỉnh', 0, 0.00),
	(238, 65, 'chọn lọc', 0, 0.00),
	(239, 65, 'bao quát', 0, 0.00);

-- Dumping structure for table quanlycauhoi.dethi
CREATE TABLE IF NOT EXISTS `dethi` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `MonHocId` int NOT NULL,
  `TieuDe` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `ThoiGianLam` int NOT NULL,
  `TongDiem` decimal(5,2) NOT NULL DEFAULT '0.00',
  `CachTao` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `NguoiTaoId` int NOT NULL,
  `NgayTao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `TrangThai` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Draft',
  `NguoiDuyetId` int DEFAULT NULL,
  `NgayDuyet` datetime DEFAULT NULL,
  `LyDoTuChoi` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `FK_DeThi_MonHoc` (`MonHocId`),
  KEY `FK_DeThi_NguoiTao` (`NguoiTaoId`),
  KEY `FK_DeThi_NguoiDuyet` (`NguoiDuyetId`),
  CONSTRAINT `FK_DeThi_MonHoc` FOREIGN KEY (`MonHocId`) REFERENCES `monhoc` (`Id`),
  CONSTRAINT `FK_DeThi_NguoiDuyet` FOREIGN KEY (`NguoiDuyetId`) REFERENCES `nguoidung` (`Id`),
  CONSTRAINT `FK_DeThi_NguoiTao` FOREIGN KEY (`NguoiTaoId`) REFERENCES `nguoidung` (`Id`),
  CONSTRAINT `CK_DeThi_CachTao` CHECK ((`CachTao` in (_utf8mb4'Manual',_utf8mb4'Random'))),
  CONSTRAINT `CK_DeThi_TrangThai` CHECK ((`TrangThai` in (_utf8mb4'Draft',_utf8mb4'Pending',_utf8mb4'Approved',_utf8mb4'Rejected')))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.dethi: ~2 rows (approximately)
INSERT INTO `dethi` (`Id`, `MonHocId`, `TieuDe`, `ThoiGianLam`, `TongDiem`, `CachTao`, `NguoiTaoId`, `NgayTao`, `TrangThai`, `NguoiDuyetId`, `NgayDuyet`, `LyDoTuChoi`) VALUES
	(3, 1, 'De thi kiem tra thu cong', 60, 10.00, 'Manual', 2, '2026-11-22 22:59:47', 'Draft', NULL, NULL, NULL),
	(4, 1, 'test 1', 60, 10.00, 'Manual', 7, '2026-11-29 14:02:10', 'Approved', 3, '2026-11-29 14:04:35', NULL),
	(5, 1, 'test 2', 60, 10.00, 'Random', 7, '2026-11-29 14:03:44', 'Approved', 3, '2026-11-29 14:04:40', NULL),
	(6, 1, 'kiểm tra', 120, 100.00, 'Manual', 7, '2026-11-29 21:21:46', 'Approved', 3, '2026-11-29 21:23:55', NULL),
	(7, 1, 'kiểm tra 15', 120, 10.00, 'Random', 7, '2026-11-29 21:23:16', 'Rejected', 3, '2026-11-29 21:24:08', 'không đạt');

-- Dumping structure for table quanlycauhoi.lichsuxuat
CREATE TABLE IF NOT EXISTS `lichsuxuat` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `DeThiId` int NOT NULL,
  `NguoiDungId` int NOT NULL,
  `LoaiFile` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `TenFile` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ThoiGian` datetime NOT NULL,
  PRIMARY KEY (`Id`),
  KEY `ix_lichsuxuat_thoigian` (`ThoiGian`),
  KEY `fk_lichsuxuat_dethi` (`DeThiId`),
  KEY `fk_lichsuxuat_nguoidung` (`NguoiDungId`),
  CONSTRAINT `fk_lichsuxuat_dethi` FOREIGN KEY (`DeThiId`) REFERENCES `dethi` (`Id`) ON DELETE CASCADE,
  CONSTRAINT `fk_lichsuxuat_nguoidung` FOREIGN KEY (`NguoiDungId`) REFERENCES `nguoidung` (`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.lichsuxuat: ~0 rows (approximately)
INSERT INTO `lichsuxuat` (`Id`, `DeThiId`, `NguoiDungId`, `LoaiFile`, `TenFile`, `ThoiGian`) VALUES
	(1, 5, 4, 'dap-an-word', 'DapAn_5.docx', '2026-11-29 14:04:55'),
	(2, 5, 4, 'word', 'DeThi_5.docx', '2026-11-29 14:05:03'),
	(3, 4, 4, 'pdf', 'DeThi_4.pdf', '2026-11-29 14:05:43');

-- Dumping structure for table quanlycauhoi.matrande
CREATE TABLE IF NOT EXISTS `matrande` (
  `DeThiId` int NOT NULL,
  `ChuongId` int NOT NULL,
  `LoaiCauHoi` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `DoKho` tinyint NOT NULL,
  `SoLuong` int NOT NULL DEFAULT '0',
  `DiemMoiCau` decimal(4,2) NOT NULL DEFAULT '0.00',
  PRIMARY KEY (`DeThiId`,`ChuongId`,`LoaiCauHoi`,`DoKho`),
  KEY `FK_MaTran_Chuong` (`ChuongId`),
  CONSTRAINT `FK_MaTran_Chuong` FOREIGN KEY (`ChuongId`) REFERENCES `chuong` (`Id`),
  CONSTRAINT `FK_MaTran_DeThi` FOREIGN KEY (`DeThiId`) REFERENCES `dethi` (`Id`) ON DELETE CASCADE,
  CONSTRAINT `CK_MaTran_DoKho` CHECK ((`DoKho` between 1 and 3)),
  CONSTRAINT `CK_MaTran_Loai` CHECK ((`LoaiCauHoi` in (_utf8mb4'MultipleChoice',_utf8mb4'Essay'))),
  CONSTRAINT `CK_MaTran_SoLuong` CHECK ((`SoLuong` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.matrande: ~0 rows (approximately)
INSERT INTO `matrande` (`DeThiId`, `ChuongId`, `LoaiCauHoi`, `DoKho`, `SoLuong`, `DiemMoiCau`) VALUES
	(5, 1, 'Essay', 3, 1, 4.00),
	(5, 1, 'MultipleChoice', 1, 3, 1.00),
	(5, 1, 'MultipleChoice', 2, 3, 1.00),
	(7, 2, 'Essay', 3, 1, 4.00),
	(7, 2, 'MultipleChoice', 1, 3, 1.00),
	(7, 2, 'MultipleChoice', 2, 3, 1.00);

-- Dumping structure for table quanlycauhoi.monhoc
CREATE TABLE IF NOT EXISTS `monhoc` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `MaMon` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `TenMon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `HoatDong` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`Id`),
  UNIQUE KEY `MaMon` (`MaMon`),
  UNIQUE KEY `TenMon` (`TenMon`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.monhoc: ~3 rows (approximately)
INSERT INTO `monhoc` (`Id`, `MaMon`, `TenMon`, `HoatDong`) VALUES
	(1, 'LTHDT', 'Lập trình hướng đối tượng', 1),
	(2, 'CS102', 'Cơ sở dữ liệu', 1),
	(3, 'LTC01', 'Lập trình C sharp', 1),
	(4, 'CNPM', 'Công Nghệ Phần Mềm', 1),
	(5, 'GT', 'Giải Tích', 1),
	(6, 'TTNT', 'Trí Tuệ Nhân Tạo', 1);

-- Dumping structure for table quanlycauhoi.nguoidung
CREATE TABLE IF NOT EXISTS `nguoidung` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `MaNguoiDung` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `TenDangNhap` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `MatKhauMaHoa` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `HoTen` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `Email` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `SoDienThoai` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `VaiTro` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `HoatDong` tinyint(1) NOT NULL DEFAULT '1',
  `BatDoiMatKhau` tinyint(1) NOT NULL DEFAULT '1',
  `NgayTao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`Id`),
  UNIQUE KEY `MaNguoiDung` (`MaNguoiDung`),
  UNIQUE KEY `TenDangNhap` (`TenDangNhap`),
  UNIQUE KEY `Email` (`Email`),
  CONSTRAINT `CK_NguoiDung_VaiTro` CHECK ((`VaiTro` in (_utf8mb4'QuanTriVien',_utf8mb4'GiaoVien',_utf8mb4'TruongBoMon',_utf8mb4'BoKhaoThi')))
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.nguoidung: ~10 rows (approximately)
INSERT INTO `nguoidung` (`Id`, `MaNguoiDung`, `TenDangNhap`, `MatKhauMaHoa`, `HoTen`, `Email`, `SoDienThoai`, `VaiTro`, `HoatDong`, `BatDoiMatKhau`, `NgayTao`) VALUES
	(1, 'AD001', 'AD001', '$2b$11$amsR2Qao3Whis9dLxl5CX.0OZ9ta72a4UPWTQjr9yKRQ0BCFHuXgi', 'Bạch Ngọc Sáng', 'bachngocsang057@gmail.com', '0335999057', 'QuanTriVien', 1, 0, '2026-11-15 21:21:20'),
	(2, 'GV001', 'GV001', '$2a$11$oqQ677ncWYzb4OOvh9CRhuy2exrGykQpG.BBimfp0Rmz7QhUAgZrC', 'Phạm Văn Toàn', 'phamngoctoan1401@gmail.com', '0876549958', 'GiaoVien', 1, 0, '2026-11-15 21:21:20'),
	(3, 'TBM001', 'TBM001', '$2a$11$DzpQHajnMYfjvQnr5rEkuOH1kiqf5tbc9UvTSrvGrwNYVxQSb.dHS', 'Nguyễn Thái Bảo', 'nbao04555@gmail.com', '0362783224', 'TruongBoMon', 1, 0, '2026-11-15 21:21:20'),
	(4, 'KT001', 'KT001', '$2a$11$MKu6Q8y52t1Rawv4N8eHUObepQqdyfeE94iXJtMzOl4dqznGGCD3K', 'Đào Quang Huy', 'huydz1981@gmal.com', '0366561115', 'BoKhaoThi', 1, 0, '2026-11-15 21:21:20'),
	(5, 'GV002', 'GV002', '$2a$11$mQcGSSAXgYkrdR0061PHguhb7j/7CK73hht1rcUeiaHOL3iz3dqNK', 'Hoàng Tiến Đạt', 'HoangDat006@gmail.com', '0335888057', 'GiaoVien', 1, 0, '2026-11-17 22:07:32'),
	(6, 'QTV02', 'QTV02', '$2a$11$5Tyk4Kg3O5O/wLNNJRyACOp.e0lB4iO5drzZkD92EUy8R9wfS/tT6', 'Đặng Hà Linh', 'DanghaLinh@gmail.com', '0335111057', 'QuanTriVien', 1, 0, '2026-11-20 19:58:15'),
	(7, 'GV003', 'GV003', '$2a$11$5YOPrv13ykL5zeESb7v8WuLr4xIIaNtblusjz6Ii6ZbZt9wjDtXWC', 'Du Thái Ni', 'DuThaiNi@gmail.com', '0335222057', 'GiaoVien', 1, 0, '2026-11-20 19:59:43'),
	(8, 'BKT01', 'BKT01', '$2a$11$AaAUyhvESTbY1bzohHA5FOKJgUbRCr4ydOMThbfkmU8ugDyD6bLta', 'Tái Nhã', 'TaiNha@gmail.com', '0335333057', 'BoKhaoThi', 1, 0, '2026-11-20 20:00:47'),
	(9, 'TBM01', 'TBM01', '$2a$11$.wN3fEX1hgiiRus5CK2rKuMkE87o60PiHNcTGOCMpf2zbWyO7SRhi', 'Lương Gia Nhân', 'LuongGiaNhan@gmail.com', '0335444057', 'TruongBoMon', 0, 0, '2026-11-20 20:01:56'),
	(16, 'GV10', 'GV10', '$2a$11$mMoWgHC0eH5tyNvO1n0O1u9XxOy616qpgQ5ml9Zc6xXA3G7zc3yeK', 'Châu Bùi', 'phamvantoan14120@gmail.com', '0123456789', 'GiaoVien', 1, 0, '2026-11-28 22:07:51');

-- Dumping structure for table quanlycauhoi.nhatkyguimail
CREATE TABLE IF NOT EXISTS `nhatkyguimail` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `NguoiDungId` int DEFAULT NULL,
  `EmailNguoiNhan` varchar(150) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `LoaiEmail` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Khac',
  `TieuDe` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ThoiGianGui` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ThanhCong` tinyint(1) NOT NULL,
  `ThongBaoLoi` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `FK_NKGM_NguoiDung` (`NguoiDungId`),
  CONSTRAINT `FK_NKGM_NguoiDung` FOREIGN KEY (`NguoiDungId`) REFERENCES `nguoidung` (`Id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.nhatkyguimail: ~2 rows (approximately)
INSERT INTO `nhatkyguimail` (`Id`, `NguoiDungId`, `EmailNguoiNhan`, `LoaiEmail`, `TieuDe`, `ThoiGianGui`, `ThanhCong`, `ThongBaoLoi`) VALUES
	(1, 16, 'phamvantoan14120@gmail.com', 'GuiThongTinTaiKhoan', 'Thông tin tài khoản hệ thống quản lý đề thi', '2026-11-28 22:07:51', 1, NULL),
	(2, 16, 'phamvantoan14120@gmail.com', 'QuenMatKhau', 'Mã OTP đặt lại mật khẩu', '2026-11-28 22:09:16', 1, NULL);

-- Dumping structure for table quanlycauhoi.phancongmonhoc
CREATE TABLE IF NOT EXISTS `phancongmonhoc` (
  `NguoiDungId` int NOT NULL,
  `MonHocId` int NOT NULL,
  PRIMARY KEY (`NguoiDungId`,`MonHocId`),
  KEY `FK_PC_MonHoc` (`MonHocId`),
  CONSTRAINT `FK_PC_MonHoc` FOREIGN KEY (`MonHocId`) REFERENCES `monhoc` (`Id`),
  CONSTRAINT `FK_PC_NguoiDung` FOREIGN KEY (`NguoiDungId`) REFERENCES `nguoidung` (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.phancongmonhoc: ~6 rows (approximately)
INSERT INTO `phancongmonhoc` (`NguoiDungId`, `MonHocId`) VALUES
	(2, 3),
	(2, 4),
	(3, 1),
	(5, 6),
	(7, 1),
	(7, 2),
	(16, 5);

-- Dumping structure for table quanlycauhoi.xacminhotp
CREATE TABLE IF NOT EXISTS `xacminhotp` (
  `Id` int NOT NULL AUTO_INCREMENT,
  `NguoiDungId` int NOT NULL,
  `EmailNguoiNhan` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `MaOtpHash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ThoiGianHetHan` datetime NOT NULL,
  `SoLanNhapSai` tinyint unsigned NOT NULL DEFAULT '0',
  `DaSuDung` tinyint(1) NOT NULL DEFAULT '0',
  `ThoiGianTao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ThoiGianSuDung` datetime DEFAULT NULL,
  PRIMARY KEY (`Id`),
  KEY `IX_XacMinhOTP_NguoiDungId` (`NguoiDungId`),
  KEY `IX_XacMinhOTP_ThoiGianHetHan` (`ThoiGianHetHan`),
  CONSTRAINT `FK_XacMinhOTP_NguoiDung` FOREIGN KEY (`NguoiDungId`) REFERENCES `nguoidung` (`Id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table quanlycauhoi.xacminhotp: ~2 rows (approximately)
INSERT INTO `xacminhotp` (`Id`, `NguoiDungId`, `EmailNguoiNhan`, `MaOtpHash`, `ThoiGianHetHan`, `SoLanNhapSai`, `DaSuDung`, `ThoiGianTao`, `ThoiGianSuDung`) VALUES
	(1, 1, 'bachngocsang057@gmail.com', '$2a$11$3IZtI7NukNarqaENHBgg1.ug9sJYhTFrbmFTUjbtCzLoVs/.ZgFqu', '2026-11-28 21:19:45', 0, 0, '2026-11-28 21:09:45', NULL),
	(2, 16, 'phamvantoan14120@gmail.com', '$2a$11$NO6h0AP68ffSTvecBduUrOOWBysOrT2JJ/eS79jBgP6TRBPZ/USV2', '2026-11-28 22:19:15', 0, 1, '2026-11-28 22:09:15', '2026-11-28 22:09:40');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
