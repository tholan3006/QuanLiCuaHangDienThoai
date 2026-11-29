const fs = require('fs');
const path = require('path');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  ImageRun,
  BorderStyle,
  PageBreak,
} = require('docx');

const IMG_DIR = path.join(__dirname, '../docs/screenshots');
const OUTPUT_PATH = path.join(__dirname, '../docs/report/BaoCao_ThanhVien5_QuanLyHoaDon_ThongKe_DuLieuDemo.docx');

function getImage(filename, targetWidth = 500) {
  const p = path.join(IMG_DIR, filename);
  if (fs.existsSync(p)) {
    const buf = fs.readFileSync(p);
    let targetHeight = 234;
    if (filename.endsWith('.png') && buf.length > 24) {
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      if (w > 0 && h > 0) {
        targetHeight = Math.round(targetWidth / (w / h));
      }
    }
    return new ImageRun({
      data: buf,
      transformation: { width: targetWidth, height: targetHeight },
    });
  }
  return new TextRun({ text: `[Hình ảnh: ${filename}]`, italics: true, color: '888888' });
}

function createImageBlock(filename, caption, targetWidth = 500) {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 180, after: 60 },
      children: [getImage(filename, targetWidth)],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 180 },
      children: [
        new TextRun({
          text: caption,
          italics: true,
          bold: true,
          size: 20, // 10pt
          color: '334155',
        }),
      ],
    }),
  ];
}

function p(text, options = {}) {
  const runs = Array.isArray(text)
    ? text
    : [new TextRun({ text, size: 23, color: '1E293B', ...options })];
  return new Paragraph({
    alignment: options.alignment || AlignmentType.LEFT,
    spacing: { before: 90, after: 90, line: 280 }, // 1.15 line height
    children: runs,
  });
}

function bullet(text, boldPrefix = '') {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 60, after: 60, line: 260 },
    children: [
      boldPrefix ? new TextRun({ text: boldPrefix + ' ', bold: true, size: 23, color: '0F172A' }) : new TextRun({ text: '' }),
      new TextRun({ text, size: 23, color: '1E293B' }),
    ],
  });
}

function h1(text, pageBreakBefore = false) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    pageBreakBefore,
    spacing: { before: 400, after: 140 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 30, // 15pt
        color: '1E3A8A', // Deep Navy
      }),
    ],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 100 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 26, // 13pt
        color: '0369A1', // Sky blue
      }),
    ],
  });
}

function h3(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_3,
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 23, // 11.5pt
        color: '334155',
      }),
    ],
  });
}

function createTable(headers, rows, colWidths = []) {
  const tableRows = [];

  // Header row
  tableRows.push(
    new TableRow({
      tableHeader: true,
      children: headers.map((h, i) => {
        const cellOptions = {
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 80, after: 80 },
              children: [new TextRun({ text: h, bold: true, size: 20, color: 'FFFFFF' })],
            }),
          ],
          shading: { fill: '1E3A8A' },
        };
        if (colWidths[i]) {
          cellOptions.width = { size: colWidths[i], type: WidthType.PERCENTAGE };
        }
        return new TableCell(cellOptions);
      }),
    })
  );

  // Data rows
  rows.forEach((row, rIdx) => {
    const isEven = rIdx % 2 === 1;
    tableRows.push(
      new TableRow({
        children: row.map((cellText, i) => {
          const lines = String(cellText).split('\n');
          const cellOptions = {
            children: lines.map(line => new Paragraph({
              alignment: i === 0 ? AlignmentType.CENTER : AlignmentType.LEFT,
              spacing: { before: 40, after: 40 },
              children: [new TextRun({ text: line, size: 20, color: '1E293B' })],
            })),
            shading: { fill: isEven ? 'F8FAFC' : 'FFFFFF' },
          };
          if (colWidths[i]) {
            cellOptions.width = { size: colWidths[i], type: WidthType.PERCENTAGE };
          }
          return new TableCell(cellOptions);
        }),
      })
    );
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: tableRows,
  });
}

// ASSEMBLE REPORT SECTIONS
const sections = [];

// ==========================================
// 1. TRANG BÌA (COVER PAGE)
// ==========================================
const coverChildren = [
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 80 },
    children: [
      new TextRun({ text: 'TRƯỜNG ĐẠI HỌC SÀI GÒN', bold: true, size: 28, color: '1E3A8A' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 40, after: 300 },
    children: [
      new TextRun({ text: 'KHOA CÔNG NGHỆ THÔNG TIN', bold: true, size: 26, color: '0369A1' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 120 },
    children: [
      new TextRun({ text: 'BÁO CÁO TIỂU LUẬN / ĐỒ ÁN HỌC PHẦN', bold: true, size: 30, color: '0F172A' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 200 },
    children: [
      new TextRun({ text: 'HỌC PHẦN: PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG THÔNG TIN', bold: true, size: 24, color: '475569' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 300, after: 100 },
    children: [
      new TextRun({ text: 'ĐỀ TÀI:', bold: true, size: 24, color: '0369A1' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 60, after: 400 },
    children: [
      new TextRun({ text: 'HỆ THỐNG QUẢN LÝ VÀ BÁN HÀNG CỬA HÀNG ĐIỆN THOẠI IPHONE\n(iStore Vietnam System)', bold: true, size: 32, color: '1E3A8A' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({ text: 'BÁO CÁO CHUYÊN ĐỀ CHI TIẾT - PHÂN HỆ THÀNH VIÊN 5:', bold: true, size: 26, color: '0F172A' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 40, after: 500 },
    children: [
      new TextRun({ text: 'QUẢN LÝ HÓA ĐƠN BÁN HÀNG, BÁO CÁO THỐNG KÊ DOANH THU,\nĐỒNG BỘ THỜI GIAN THỰC & KHỞI TẠO DỮ LIỆU DEMO', bold: true, size: 26, color: '2563EB' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 400, after: 80 },
    children: [
      new TextRun({ text: 'Sinh viên thực hiện: ', bold: true, size: 24 }),
      new TextRun({ text: 'Phan Việt Quang (Thành viên 5)', bold: true, size: 24, color: '1E3A8A' }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 60, after: 80 },
    children: [
      new TextRun({ text: 'Mã số sinh viên: ', bold: true, size: 24 }),
      new TextRun({ text: '312xxxxxxx', size: 24 }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 60, after: 80 },
    children: [
      new TextRun({ text: 'Phạm vi phụ trách: ', bold: true, size: 24 }),
      new TextRun({ text: 'Mục A4 (Hóa đơn & Thống kê); Hỗ trợ Mục II.1 (CSDL & Dữ liệu mẫu); Triển khai & Kiểm thử', size: 24 }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.LEFT,
    spacing: { before: 60, after: 500 },
    children: [
      new TextRun({ text: 'Giảng viên hướng dẫn: ', bold: true, size: 24 }),
      new TextRun({ text: '[Giảng viên phụ trách học phần]', size: 24 }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 100 },
    children: [
      new TextRun({ text: 'Thành phố Hồ Chí Minh, Tháng 11 Năm 2026', italics: true, size: 22, color: '64748B' }),
    ],
  }),
];

sections.push({ children: coverChildren });

// ==========================================
// 2. NỘI DUNG CHÍNH CỦA BÁO CÁO (MAIN CONTENT)
// ==========================================
const bodyChildren = [
  h1('LỜI MỞ ĐẦU & TỔNG QUAN PHÂN HỆ PHỤ TRÁCH'),
  p('Trong bối cảnh thị trường bán lẻ các sản phẩm công nghệ cao, đặc biệt là hệ sinh thái iPhone chính hãng Apple VN/A, chu trình quản lý bán hàng đòi hỏi sự chính xác tuyệt đối trong khâu kiểm soát tồn kho, lập chứng từ hóa đơn và phân tích tài chính. Phân hệ Quản lý Hóa đơn, Thống kê Doanh thu và Dữ liệu mẫu (do Thành viên 5 đảm nhiệm) giữ vai trò là "trung tâm kiểm soát tài chính và dữ liệu" của toàn bộ đồ án.'),
  p([
    new TextRun({ text: 'Phạm vi công việc được phân công theo đề bài môn học bao gồm: ', bold: true }),
  ]),
  bullet('Quản lý hóa đơn bán hàng, lưu trữ thông tin giao dịch, phát hành hóa đơn khổ A4 chuyên nghiệp bằng react-to-print, tra cứu lịch sử chứng từ và xử lý thu hồi hóa đơn VOID khi đơn bị hủy (20 điểm Mục A4).', '1. Hóa đơn bán hàng:'),
  bullet('Xây dựng Dashboard thống kê doanh thu bán ròng (chỉ tính từ hóa đơn hợp lệ ISSUED, loại trừ hóa đơn VOID), tổng sản phẩm bán ra, tỷ lệ hủy đơn, Top 5 sản phẩm bán chạy nhất, lọc dữ liệu theo ngày và tháng (Mục A4).', '2. Báo cáo thống kê:'),
  bullet('Khởi tạo dữ liệu mẫu cho toàn bộ 6 bảng CSDL qua prisma/seed.ts và database_script.sql; chuẩn bị 15 sản phẩm iPhone thực tế; 3 nhóm tài khoản phân quyền (ADMIN, STAFF, CUSTOMER); thiết lập sẵn 4 trường hợp nghiệp vụ đơn hàng đối chiếu tồn kho.', '3. Dữ liệu mẫu (Demo Data):'),
  bullet('Xây dựng cơ chế tương tác thời gian thực (Real-time BroadcastChannel <10ms) giữa Khách hàng và Nhân viên (Staff); xây dựng tài liệu hướng dẫn cài đặt, triển khai, hướng dẫn sử dụng kèm ảnh minh họa và tập tin readme.txt nộp bài.', '4. Triển khai & Kiểm thử:'),

  h1('CHƯƠNG 1: XÂY DỰNG DỮ LIỆU DEMO VÀ 4 TRƯỜNG HỢP NGHIỆP VỤ CỐT LÕI', true),
  h2('1.1. Khởi tạo Cơ sở Dữ liệu & Dữ liệu Mẫu 6 Bảng'),
  p('Để phục vụ kiểm thử và chấm điểm ngay khi khởi động hệ thống, cơ sở dữ liệu đã được nạp dữ liệu demo chuẩn mực qua hai kênh: mã nguồn khởi tạo tự động prisma/seed.ts và kịch bản nộp bài database_script.sql. Dữ liệu bao gồm đầy đủ 6 thực thể quan hệ: TAI_KHOAN, DANH_MUC, SAN_PHAM, TON_KHO, DON_HANG, CHI_TIET_DON_HANG và HOA_DON.'),

  h2('1.2. Danh mục 15 Sản phẩm iPhone Thực tế & Chuẩn Hình ảnh Vector'),
  p('Toàn bộ 15 sản phẩm iPhone được thiết kế tỉ mỉ theo đúng thông số của Apple, bao gồm mã SKU, dung lượng bộ nhớ, màu sắc đặc trưng, giá bán niêm yết và số lượng tồn kho ban đầu:'),
  createTable(
    ['ID', 'Tên sản phẩm', 'Dòng máy', 'Dung lượng', 'Màu sắc', 'Mã SKU', 'Giá bán (VNĐ)', 'Tồn kho ban đầu'],
    [
      ['#1', 'iPhone 16 Pro Max', '16 Series', '256GB', 'Titan Sa Mạc', 'IP16PM-256-DES', '34.990.000', '25'],
      ['#2', 'iPhone 16 Pro Max', '16 Series', '512GB', 'Titan Tự Nhiên', 'IP16PM-512-NAT', '40.990.000', '15'],
      ['#3', 'iPhone 16 Pro Max', '16 Series', '1TB', 'Titan Đen', 'IP16PM-1TB-BLK', '46.990.000', '10'],
      ['#4', 'iPhone 16 Pro', '16 Series', '128GB', 'Titan Trắng', 'IP16P-128-WHT', '28.990.000', '20'],
      ['#5', 'iPhone 16 Pro', '16 Series', '256GB', 'Titan Tự Nhiên', 'IP16P-256-NAT', '31.990.000', '18'],
      ['#6', 'iPhone 16 Plus', '16 Series', '128GB', 'Xanh Lưu Ly', 'IP16PL-128-BLU', '25.990.000', '18'],
      ['#7', 'iPhone 16', '16 Series', '128GB', 'Hồng', 'IP16-128-PNK', '22.990.000', '30'],
      ['#8', 'iPhone 16', '16 Series', '256GB', 'Đen', 'IP16-256-BLK', '25.490.000', '22'],
      ['#9', 'iPhone 15 Pro Max', '15 Series', '256GB', 'Titan Tự Nhiên', 'IP15PM-256-NAT', '29.490.000', '12'],
      ['#10', 'iPhone 15 Pro Max', '15 Series', '512GB', 'Titan Xanh', 'IP15PM-512-BLU', '34.990.000', '8'],
      ['#11', 'iPhone 15 Pro', '15 Series', '128GB', 'Titan Đen', 'IP15P-128-BLK', '24.990.000', '14'],
      ['#12', 'iPhone 15', '15 Series', '128GB', 'Xanh Lá', 'IP15-128-GRN', '19.490.000', '16'],
      ['#13', 'iPhone 14', '14 Series', '128GB', 'Tím', 'IP14-128-PUR', '15.990.000', '16'],
      ['#14', 'iPhone 13', '13 Series', '128GB', 'Trắng Ánh Sao', 'IP13-128-STA', '13.490.000', '20'],
      ['#15', 'iPhone 13 Pro Max', '13 Series', '128GB', 'Xanh Alpine', 'IP13PM-128-ALP', '21.990.000', '0 (Ẩn SP)'],
    ],
    [6, 22, 12, 10, 14, 16, 12, 8]
  ),

  h2('1.3. Danh sách Tài khoản Mẫu và Phân quyền Hệ thống'),
  p('Hệ thống cấu hình sẵn 6 tài khoản mẫu đại diện cho 3 nhóm vai trò, tất cả đều có mật khẩu mặc định là 123456:'),
  createTable(
    ['Vai trò', 'Tên đăng nhập', 'Email', 'Họ và tên', 'Chức danh & Quyền hạn'],
    [
      ['ADMIN', 'admin', 'admin@iphonestore.vn', 'Quản Trị Viên Hệ Thống', 'Quản trị tài khoản, phân quyền, cấu hình hệ thống máy chủ'],
      ['STAFF', 'nhanvien1', 'nhanvien1@iphonestore.vn', 'Trần Minh Tuấn', 'Duyệt đơn, trừ kho, bàn giao ĐVVC, tra cứu & in hóa đơn'],
      ['STAFF', 'nhanvien2', 'nhanvien2@iphonestore.vn', 'Lê Thị Thu Hà', 'Quản lý kho hàng, xử lý đơn hủy, kiểm tra thống kê doanh số'],
      ['CUSTOMER', 'khachhang1', 'khachhang1@gmail.com', 'Nguyễn Văn An', 'Mua hàng, giỏ hàng chọn lọc, xác nhận nhận hàng'],
      ['CUSTOMER', 'khachhang2', 'khachhang2@gmail.com', 'Trần Thị Bình', 'Thanh toán chuyển khoản VietQR, theo dõi đơn hàng'],
      ['CUSTOMER', 'khachhang3', 'khachhang3@gmail.com', 'Lê Hoàng Cường', 'Đăng ký tài khoản mới, mua hàng COD, theo dõi đơn'],
    ],
    [12, 15, 23, 20, 30]
  ),

  h2('1.4. Đối chiếu 4 Trường Hợp Nghiệp Vụ Cốt Lõi (Đơn hàng, Kho & Hóa đơn)'),
  p('Theo đúng yêu cầu chấm điểm của đề bài, 4 trường hợp nghiệp vụ mẫu được thiết lập để chứng minh tính nhất quán giữa Đơn hàng, Tồn kho và Hóa đơn:'),
  createTable(
    ['Trường hợp', 'Mã Đơn', 'Trạng thái Đơn', 'Biến động Tồn kho (TON_KHO)', 'Trạng thái Hóa đơn (HOA_DON)', 'Ý nghĩa nghiệp vụ & Kiểm toán'],
    [
      [
        'TH1: PENDING\n(Chờ duyệt)',
        '#1',
        'CHO_XAC_NHAN',
        'Kho CHƯA BỊ TRỪ.\nSP #7 giữ nguyên 30 máy.',
        'CHƯA CÓ HÓA ĐƠN.',
        'Khách vừa gửi yêu cầu đặt hàng. Hàng chưa xuất kho nên chưa phát sinh nghĩa vụ tài chính/hóa đơn.',
      ],
      [
        'TH2: APPROVED\n(Duyệt thành công)',
        '#2\n#3',
        'HOAN_THANH',
        'Kho ĐÃ BỊ TRỪ CHÍNH XÁC:\nSP #1 trừ 1 máy (25->24)\nSP #9 trừ 1 (12->11)\nSP #13 trừ 1 (16->15)',
        'Phát sinh Hóa đơn ISSUED:\nHĐ #1: 34.990.000 ₫\nHĐ #2: 45.480.000 ₫',
        'Staff duyệt đơn, hàng xuất kho giao cho khách. Hóa đơn hợp lệ được phát hành và cộng vào Doanh thu bán ròng.',
      ],
      [
        'TH3: CANCELLED\nsau APPROVED',
        '#4',
        'DA_HUY',
        'Kho ĐÃ HOÀN TRẢ ĐỦ:\nSP #4 hoàn 2 máy\n(20 - 2 + 2 = 20 máy)',
        'Chuyển Hóa đơn sang VOID:\nHĐ #3: 57.980.000 ₫ (VOID)',
        'Đơn đã duyệt nhưng bị hủy sau đó: kho phải nhập lại hàng, hóa đơn bị thu hồi (VOID) và loại trừ khỏi doanh thu.',
      ],
      [
        'TH4: CANCELLED\nkhi PENDING',
        '#5',
        'DA_HUY',
        'Kho GIỮ NGUYÊN.\nSP #6 giữ nguyên 18 máy.',
        'HOÀN TOÀN KHÔNG CÓ HĐ.',
        'Khách hàng hủy đơn khi còn chờ duyệt: kho chưa từng bị trừ nên không cần hoàn trả, không phát sinh hóa đơn.',
      ],
    ],
    [15, 8, 14, 25, 20, 18]
  ),

  h1('CHƯƠNG 2: THIẾT KẾ VÀ XÂY DỰNG CHỨC NĂNG BACKEND & FRONTEND', true),
  h2('2.1. Thiết kế Module Hóa Đơn & Báo Cáo Backend (NestJS + Prisma)'),
  p('Backend được phân tách độc lập thành hai module chuyên trách: InvoicesModule và ReportsModule. Đảm bảo toàn bộ thao tác duyệt đơn, trừ kho và lập hóa đơn phải nằm trong cùng một Prisma Interactive Transaction:'),
  bullet('Giao dịch nguyên tử (Atomic Transaction): Nhận transaction client $tx từ orders.service để tạo bản ghi HOA_DON ngay khi đơn hàng chuyển sang APPROVED. Nếu có lỗi, toàn bộ thao tác trừ kho và tạo hóa đơn sẽ tự động rollback.', '1. Lập hóa đơn:'),
  bullet('Lấy định danh nhân viên: Trích xuất staffId và staffName từ JWT Token của phiên đăng nhập nhân viên hiện tại để ghi nhận chính xác người lập phiếu (bảo đảm tính giải trình).', '2. Nhân viên lập:'),
  bullet('Chuyển trạng thái VOID: Khi đơn hàng đã duyệt bị hủy, hệ thống gọi hàm voidInvoice(orderId) để chuyển trạng thái hóa đơn tương ứng sang VOID và hoàn trả số lượng máy về bảng TON_KHO.', '3. Thu hồi hóa đơn:'),
  bullet('API tra cứu hóa đơn: GET /invoices hỗ trợ lọc theo khoảng ngày (fromDate, toDate), trạng thái (ISSUED, VOID), hình thức thanh toán và phân trang chuẩn mực.', '4. Tra cứu chứng từ:'),

  h2('2.2. Thuật toán Bảo Toàn Doanh Thu Bán Ròng (Net Revenue Formula)'),
  p('Hệ thống thống kê ReportsModule áp dụng công thức chuẩn kế toán doanh nghiệp để loại trừ triệt để rủi ro gian lận hoặc sai lệch số liệu:'),
  p([
    new TextRun({ text: 'Công thức: ', bold: true }),
    new TextRun({ text: 'Doanh thu bán ròng = Tổng tiền các HĐ trạng thái ISSUED (Tuyệt đối không cộng HĐ VOID)', italics: true, bold: true, color: '1E3A8A' }),
  ]),
  p('Đối chiếu thực tế trên tập dữ liệu mẫu:'),
  bullet('Hóa đơn #1 (ISSUED - Đơn #2): 34.990.000 VNĐ (Hợp lệ, được tính).', '+'),
  bullet('Hóa đơn #2 (ISSUED - Đơn #3): 45.480.000 VNĐ (Hợp lệ, được tính).', '+'),
  bullet('Hóa đơn #3 (VOID - Đơn #4): 57.980.000 VNĐ (Đã hủy, bị loại trừ 100%).', '-'),
  p([
    new TextRun({ text: '=> Tổng doanh thu bán ròng ghi nhận trên Dashboard: ', bold: true }),
    new TextRun({ text: '34.990.000 + 45.480.000 = 80.470.000 VNĐ', bold: true, color: '16A34A', size: 26 }),
  ]),

  h2('2.3. Thiết kế Màn hình Quản lý Hóa đơn Bán hàng (/staff/invoices)'),
  p('Màn hình Quản lý Hóa đơn dành cho Staff và Admin được xây dựng trên nền tảng Next.js 14 và Ant Design v5, cung cấp trải nghiệm quản lý chứng từ cao cấp:'),
  bullet('4 Thẻ tóm tắt số liệu nhanh: Tổng số hóa đơn, Hóa đơn hợp lệ (ISSUED), Hóa đơn đã hủy (VOID), Tổng doanh thu hợp lệ ghi nhận.', 'KPI Cards:'),
  bullet('Bộ lọc đa tiêu chí: Thanh tìm kiếm thông minh theo Mã HĐ, Mã Đơn, Tên khách hàng, SĐT; Bộ lọc trạng thái; Bộ lọc hình thức thanh toán; Bộ lọc theo khoảng ngày phát hành.', 'Smart Filters:'),
  bullet('Bảng danh sách chuẩn mực: Thể hiện mã HĐ định dạng 6 chữ số (#000001), ngày lập, khách hàng, nhân viên lập, hình thức thanh toán, tổng tiền và trạng thái có màu sắc nhận diện rõ ràng.', 'Data Table:'),

  h2('2.4. Mẫu Hóa đơn Bán hàng Khổ A4 Chuyên nghiệp (react-to-print)'),
  p('Hóa đơn bán hàng được thiết kế theo tỷ lệ kích thước chuẩn A4 (210mm x 297mm), sẵn sàng in trực tiếp ra máy in laser/nhiệt hoặc lưu dưới dạng file PDF:'),
  bullet('Nhận diện thương hiệu: Logo Apple , tên hệ thống iPhone Store VN, địa chỉ trụ sở, hotline, email liên hệ.', 'Tiêu đề:'),
  bullet('Thông tin giao dịch: Số hóa đơn (#000001), ngày giờ lập phiếu chi tiết, mã đơn hàng tương ứng, tên nhân viên bán hàng.', 'Chứng từ:'),
  bullet('Thông tin khách hàng: Họ và tên người nhận, số điện thoại, địa chỉ giao nhận hàng, phương thức thanh toán.', 'Khách hàng:'),
  bullet('Bảng kê sản phẩm: Tên máy, dung lượng, màu sắc, đơn giá niêm yết, số lượng, thành tiền từng dòng.', 'Chi tiết:'),
  bullet('Tổng tiền và chữ ký: Tổng tiền thanh toán bằng số và bằng chữ, khu vực ký xác nhận của Người mua hàng và Người lập phiếu, kèm điều khoản bảo hành 12 tháng chính hãng Apple.', 'Pháp lý:'),

  h2('2.5. Dashboard Báo cáo Thống kê Doanh thu (/staff/dashboard)'),
  p('Dashboard kinh doanh ứng dụng thư viện Chart.js hiển thị bức tranh toàn cảnh về hiệu quả hoạt động:'),
  bullet('Thống kê tài chính cốt lõi: Doanh thu bán ròng, số lượng máy bán ra, tổng số đơn hàng xử lý, tỷ lệ hủy đơn.', '1. Thẻ KPI:'),
  bullet('Biểu đồ đường (Line Chart): Xu hướng biến động doanh thu theo từng ngày trong tháng, giúp phát hiện thời điểm bán hàng cao điểm.', '2. Xu hướng:'),
  bullet('Bảng Top 5 sản phẩm bán chạy: Thống kê số lượng máy bán ra, doanh số tương ứng và tỷ trọng đóng góp.', '3. Top sản phẩm:'),
  bullet('Biểu đồ cơ cấu đơn hàng & phương thức thanh toán: So sánh tỷ lệ đơn Hoàn thành vs Hủy, tỷ trọng Chuyển khoản VietQR vs COD.', '4. Cơ cấu:'),

  h2('2.6. Cơ chế Đồng bộ Thời gian thực (Real-time BroadcastChannel <10ms)'),
  p('Để đáp ứng yêu cầu tương tác trực quan cao nhất giữa Nhân viên và Khách hàng, Thành viên 5 đã thiết kế cơ chế đồng bộ sự kiện thời gian thực:'),
  bullet('BroadcastChannel API: Kết nối tức thời giữa các tab trình duyệt khác nhau với độ trễ dưới 10ms mà không làm tăng tải cho máy chủ.', 'Thời gian thực:'),
  bullet('Tự động nhảy Tab đơn hàng: Khi Staff duyệt đơn (#CHO_XAC_NHAN -> #DA_XAC_NHAN), màn hình đơn của khách hàng tự động nhảy sang mục "Đã duyệt" và hiển thị trạng thái đang chuẩn bị hàng. Khi Staff bàn giao ĐVVC, đơn tự động nhảy sang mục "Đang giao đến bạn" kèm nút "Xác nhận đã nhận hàng".', 'Chuyển tab tự động:'),
  bullet('Cơ chế Silent Background Sync: Nạp dữ liệu ngầm không sử dụng màn hình chờ quay tròn, giữ nguyên vị trí cuộn trang, giúp website hoạt động mượt mà tuyệt đối không khựng hay delay.', 'Zero-Flicker:'),

  h1('CHƯƠNG 3: PHƯƠNG ÁN CÀI ĐẶT VÀ TRIỂN KHAI HỆ THỐNG', true),
  h2('3.1. Yêu cầu Môi trường Tiên quyết'),
  bullet('Node.js: Phiên bản 18.x trở lên (đã kiểm thử tương thích tốt nhất trên Node.js v20.x và v24.x LTS).', '-'),
  bullet('PostgreSQL: Phiên bản 14 trở lên (khuyến nghị PostgreSQL 16).', '-'),
  bullet('Công cụ quản trị CSDL: DBeaver, pgAdmin hoặc pgweb.', '-'),
  bullet('Trình duyệt web hiện đại: Google Chrome, Microsoft Edge, Firefox (hỗ trợ BroadcastChannel và Flexbox/Grid).', '-'),

  h2('3.2. Quy trình Khởi tạo Cơ sở Dữ liệu'),
  bullet('Bước 1: Mở DBeaver hoặc pgAdmin, tạo mới một Database có tên là iphonestore_db.', '1.'),
  bullet('Bước 2: Mở tập tin database_script.sql tại thư mục gốc của dự án.', '2.'),
  bullet('Bước 3: Thực thi toàn bộ script SQL để khởi tạo cấu trúc 6 bảng, các ràng buộc toàn vẹn khóa ngoại và 15 sản phẩm iPhone mẫu kèm 6 tài khoản mẫu.', '3.'),

  h2('3.3. Quy trình Cài đặt và Khởi chạy Backend (NestJS)'),
  p('Mở cửa sổ dòng lệnh Terminal tại thư mục dự án và thực hiện các bước sau:'),
  bullet('Di chuyển vào thư mục backend: cd backend', '1.'),
  bullet('Cấu hình file .env: DATABASE_URL="postgresql://postgres:postgres@localhost:5432/iphonestore_db?schema=public" và PORT=4000', '2.'),
  bullet('Cài đặt thư viện phụ thuộc: npm install', '3.'),
  bullet('Sinh mã truy vấn Prisma Client: npx prisma generate', '4.'),
  bullet('Khởi chạy máy chủ Backend: npm run start:dev', '5.'),
  bullet('Địa chỉ Swagger tài liệu API: http://localhost:4000/api/docs', '6.'),

  h2('3.4. Quy trình Cài đặt và Khởi chạy Frontend (Next.js)'),
  bullet('Mở một cửa sổ Terminal mới, di chuyển vào frontend: cd frontend', '1.'),
  bullet('Cấu hình file .env.local: NEXT_PUBLIC_API_URL="http://localhost:4000/api"', '2.'),
  bullet('Cài đặt thư viện phụ thuộc: npm install', '3.'),
  bullet('Khởi chạy máy chủ Frontend: npm run dev', '4.'),
  bullet('Truy cập hệ thống tại trình duyệt: http://localhost:3000', '5.'),

  h1('CHƯƠNG 4: HƯỚNG DẪN SỬ DỤNG PHẦN MỀM KÈM HÌNH ẢNH MINH HỌA TỪNG BƯỚC', true),
  p('Dưới đây là tài liệu hướng dẫn vận hành chi tiết các quy trình nghiệp vụ cốt lõi của hệ thống kèm hình ảnh chụp giao diện thực tế:'),

  h2('Quy trình 1: Đăng nhập Hệ thống và Phân quyền Người dùng'),
  p('Người dùng nhấn vào biểu tượng tài khoản trên thanh điều hướng để mở hộp thoại Đăng Nhập. Nhập tài khoản nhân viên (nhanvien1) hoặc quản trị (admin) với mật khẩu 123456. Hệ thống tự động nhận diện vai trò, hiển thị huy hiệu chức danh và điều hướng vào đúng phân hệ:'),
  ...createImageBlock('hinh1_dang_nhap.png', 'Hình 1: Hộp thoại Đăng Nhập Hệ Thống chuẩn hóa, kiểm tra định dạng tài khoản & phân quyền vai trò'),

  h2('Quy trình 2: Quản lý Sản phẩm & Cập nhật Tồn kho Độc lập'),
  p('Nhân viên bán hàng truy cập mục Quản lý sản phẩm (/staff/products) để theo dõi danh mục máy, màu sắc chuẩn, mã SKU và số lượng tồn kho. Tại đây nhân viên có thể cập nhật số lượng tồn kho độc lập mà không bắt buộc phải sửa đổi giá bán:'),
  ...createImageBlock('hinh2_quan_ly_san_pham.png', 'Hình 2: Cổng Quản lý Sản phẩm iPhone với đầy đủ mã màu chuẩn, SKU và giá niêm yết'),
  ...createImageBlock('hinh3_cap_nhat_ton_kho.png', 'Hình 3: Hộp thoại Cập nhật số lượng tồn kho độc lập, không bắt buộc sửa đổi giá bán'),

  h2('Quy trình 3: Duyệt Đơn hàng và Đồng bộ Thời Gian Thực sang Khách hàng'),
  p('Khi nhân viên nhấn nút "Duyệt đơn & Trừ kho" tại /staff/orders, đơn hàng chuyển sang trạng thái ĐÃ DUYỆT. Ngay lập tức, tại màn hình của khách hàng (/my-orders), đơn hàng tự động chuyển sang tab "Đã duyệt" với ghi chú "Đang chuẩn bị hàng & đợi bàn giao cho ĐVVC". Tiếp tục khi nhân viên nhấn "Bàn giao ĐVVC", đơn hàng khách tự động chuyển sang "Đang giao đến bạn" kèm nút "Xác nhận đã nhận hàng":'),
  ...createImageBlock('hinh4_duyet_don_hang.png', 'Hình 4: Danh sách đơn hàng tại Cổng Quản Lý Đơn Hàng Staff với thao tác duyệt đơn & bàn giao ĐVVC'),
  ...createImageBlock('hinh5_don_hang_khach_hang.png', 'Hình 5: Lịch sử đơn hàng của Khách hàng với các tab trạng thái tự động cập nhật thời gian thực'),

  h2('Quy trình 4: Tra cứu, Lọc và In Hóa đơn Khổ A4'),
  p('Nhân viên truy cập mục "Hóa đơn bán hàng" (/staff/invoices). Tại đây nhân viên có thể tìm kiếm hóa đơn theo tên khách hàng, mã HĐ hoặc lọc theo ngày. Nhấn nút "In A4" để mở hộp thoại in chứng từ chuyên nghiệp:'),
  ...createImageBlock('hinh6_quan_ly_hoa_don.png', 'Hình 6: Màn hình Quản lý Hóa đơn Bán hàng với 4 thẻ KPI tài chính và bộ lọc đa tiêu chí'),
  ...createImageBlock('hinh7_in_hoa_don_a4.png', 'Hình 7: Mẫu hóa đơn bán hàng chuẩn khổ A4 sắc nét tích hợp react-to-print'),

  h2('Quy trình 5: Khai thác Dashboard Thống kê Kinh doanh và Doanh thu'),
  p('Truy cập mục "Thống kê bán hàng" (/staff/dashboard) để xem báo cáo doanh thu bán ròng (đã tự động loại trừ các hóa đơn VOID), theo dõi biểu đồ đường biến động theo ngày, cơ cấu đơn hàng và danh sách Top 5 sản phẩm bán chạy nhất:'),
  ...createImageBlock('hinh8_dashboard_thong_ke.png', 'Hình 8: Dashboard Báo cáo Thống kê Doanh thu và Phân tích Kinh doanh (Chart.js)'),

  h1('CHƯƠNG 5: ĐÁNH GIÁ ƯU ĐIỂM, NHƯỢC ĐIỂM VÀ HƯỚNG PHÁT TRIỂN MỞ RỘNG', true),
  h2('5.1. Đánh giá Ưu điểm Nổi bật'),
  bullet('Toàn vẹn và chính xác về tài chính: Cơ chế trừ kho khi duyệt, hoàn kho khi hủy và tự động chuyển hóa đơn sang VOID giúp số liệu kế toán luôn khớp với thực tế.', '1. Bảo toàn dữ liệu:'),
  bullet('Đồng bộ thời gian thực mượt mà: Ứng dụng BroadcastChannel API cho phép tương tác giữa 2 tab nhân viên và khách hàng dưới 10ms, không cần reload, không bị giật lag màn hình.', '2. Real-time UX:'),
  bullet('Hỗ trợ in ấn thực tế chuẩn mực: Mẫu hóa đơn A4 thiết kế đúng quy chuẩn hóa đơn bán lẻ thiết bị di động, đầy đủ điều khoản bảo hành Apple.', '3. Mẫu in chuyên nghiệp:'),
  bullet('Thống kê trực quan: Biểu đồ Chart.js sinh động, hỗ trợ phân tích xu hướng và đưa ra quyết định nhập hàng chính xác.', '4. Báo cáo phân tích:'),

  h2('5.2. Đánh giá Hạn chế Hiện tại'),
  bullet('Chưa tích hợp trực tiếp API hóa đơn điện tử có mã của cơ quan thuế (VNPT, Viettel, MISA meInvoice).', '1. Thuế điện tử:'),
  bullet('Biểu đồ thống kê hiện mới hỗ trợ chu kỳ theo ngày và tháng, chưa có tính năng so sánh cùng kỳ năm trước (Year-over-Year).', '2. So sánh chu kỳ:'),

  h2('5.3. Hướng Phát triển Mở rộng trong Tương lai'),
  bullet('Tích hợp giải pháp e-Invoice: Kết nối trực tiếp hệ thống với cổng xuất hóa đơn điện tử hợp chuẩn Tổng cục Thuế Việt Nam.', '1. E-Invoice API:'),
  bullet('Ứng dụng AI dự báo tồn kho: Phân tích tốc độ bán ra của từng phiên bản màu/dung lượng để tự động cảnh báo số lượng cần nhập kho trước mùa cao điểm.', '2. AI Demand Forecasting:'),
  bullet('Mở rộng tính năng xuất báo cáo: Hỗ trợ kết xuất dữ liệu thống kê ra file Excel (.xlsx) đa bảng tính và file PDF báo cáo tài chính định kỳ.', '3. Báo cáo đa định dạng:'),

  h1('CHƯƠNG 6: KẾT QUẢ KIỂM THỬ HỆ THỐNG (TEST CASES CHI TIẾT)', true),
  p('Bảng tổng hợp kết quả kiểm thử chức năng cho phân hệ Hóa đơn, Thống kê và Dữ liệu mẫu (8/8 ca kiểm thử ĐẠT 100%):'),
  createTable(
    ['Mã TC', 'Tên ca kiểm thử', 'Điều kiện tiên quyết', 'Các bước thực hiện', 'Kết quả mong đợi', 'Kết quả thực tế'],
    [
      ['TC-01', 'Lập hóa đơn tự động khi duyệt đơn hàng', 'Đơn hàng #2 ở trạng thái CHO_XAC_NHAN', '1. Staff duyệt đơn #2.\n2. Kiểm tra bảng HOA_DON.', 'Tạo HĐ mới ISSUED, madonhang = 2, tổng tiền khớp đơn. Tồn kho SP #1 bị trừ 1 máy.', 'ĐẠT (PASS)'],
      ['TC-02', 'Chuyển HĐ sang VOID khi hủy đơn đã duyệt', 'Đơn hàng #4 trước đó đã duyệt thành công', '1. Staff hủy đơn #4.\n2. Kiểm tra trạng thái HĐ #3.', 'HĐ #3 chuyển sang VOID. Tồn kho SP #4 được hoàn trả 2 máy về bảng TON_KHO.', 'ĐẠT (PASS)'],
      ['TC-03', 'Hủy đơn chờ duyệt không tạo hóa đơn', 'Đơn hàng #5 ở trạng thái CHO_XAC_NHAN', '1. Khách hủy đơn #5.\n2. Kiểm tra bảng HOA_DON.', 'Không có hóa đơn nào được tạo. Số lượng tồn kho SP #6 giữ nguyên.', 'ĐẠT (PASS)'],
      ['TC-04', 'Doanh thu ròng loại trừ hóa đơn VOID', 'CSDL có 2 HĐ ISSUED (80.470.000 ₫) và 1 HĐ VOID (57.980.000 ₫)', '1. Vào /staff/dashboard.\n2. Xem thẻ Doanh thu bán ròng.', 'Hiển thị chính xác 80.470.000 VNĐ, loại bỏ hoàn toàn 57.980.000 VNĐ của HĐ VOID.', 'ĐẠT (PASS)'],
      ['TC-05', 'Tra cứu & lọc hóa đơn theo ngày', 'Đã có các hóa đơn trong tháng 11/2026', '1. Vào /staff/invoices.\n2. Lọc ngày từ 01/11 đến 13/11.', 'Hiển thị đúng HĐ #1 (12/11) và HĐ #3 (05/11), tự động ẩn HĐ #2 (14/11).', 'ĐẠT (PASS)'],
      ['TC-06', 'In hóa đơn bán hàng khổ A4', 'Xem chi tiết hóa đơn #1', '1. Bấm nút In A4.\n2. Mở hộp thoại xem trước in.', 'Mẫu in chuẩn A4, hiển thị đủ logo, thông tin khách, chi tiết máy và chữ ký.', 'ĐẠT (PASS)'],
      ['TC-07', 'Thống kê Top 5 sản phẩm bán chạy', 'Đã có các giao dịch mua hàng hoàn thành', '1. Vào Dashboard thống kê.\n2. Xem bảng Top sản phẩm.', 'Hiển thị iPhone 16 Pro Max, iPhone 15 Pro Max theo thứ tự số lượng bán giảm dần.', 'ĐẠT (PASS)'],
      ['TC-08', 'Đồng bộ thời gian thực Real-time đa tab', 'Mở 2 tab: Khách hàng và Staff', '1. Staff duyệt đơn.\n2. Quan sát tab Khách.', 'Đơn hàng của khách tự động chuyển tab sang Đã duyệt ngay tức thì mà không cần F5.', 'ĐẠT (PASS)'],
    ],
    [8, 18, 18, 18, 26, 12]
  ),

  h1('PHỤ LỤC: NỘI DUNG TẬP TIN README.TXT NỘP BÀI CỦA GIẢNG VIÊN', true),
  p('Dưới đây là toàn bộ nội dung tập tin readme.txt được đính kèm ở thư mục gốc của dự án theo đúng quy định nộp bài của giảng viên:'),
  p([
    new TextRun({
      text: `================================================================================
                    TRƯỜNG ĐẠI HỌC SÀI GÒN - KHOA CÔNG NGHỆ THÔNG TIN
             BÁO CÁO ĐỒ ÁN HỌC PHẦN: PHÂN TÍCH THIẾT KẾ HỆ THỐNG THÔNG TIN
================================================================================

TÊN ĐỀ TÀI:
HỆ THỐNG QUẢN LÝ VÀ BÁN HÀNG CỬA HÀNG ĐIỆN THOẠI IPHONE (IPHONE STORE VN)

1. THÔNG TIN THÀNH VIÊN VÀ PHÂN CÔNG KHỐI LƯỢNG CÔNG VIỆC:
--------------------------------------------------------------------------------
STT | Họ và Tên            | MSSV       | Vai trò & Nhiệm vụ chính phụ trách          | Tỷ lệ (%)
----+----------------------+------------+---------------------------------------------+-----------
 1  | [Thành viên 1]       | 312xxxxxxx | TV1: Quản trị tài khoản & Phân quyền        |   100%
 2  | [Thành viên 2]       | 312xxxxxxx | TV2: Quản trị CSDL & Quản lý Sản phẩm       |   100%
 3  | [Thành viên 3]       | 312xxxxxxx | TV3: Giao diện Khách hàng & Giỏ hàng        |   100%
 4  | [Thành viên 4]       | 312xxxxxxx | TV4: Quản lý Đơn hàng & Nghiệp vụ Tồn kho   |   100%
 5  | Phan Việt Quang      | 312xxxxxxx | TV5: Quản lý Hóa đơn, Thống kê & Demo Data  |   100%
--------------------------------------------------------------------------------

2. CÔNG NGHỆ ÁP DỤNG TRONG ĐỒ ÁN:
--------------------------------------------------------------------------------
- Cơ sở dữ liệu:     PostgreSQL 16 + Prisma ORM (13 bảng dữ liệu quan hệ)
- Backend API:       NestJS 10 (TypeScript) + REST API + JWT + Swagger UI
- Frontend:          Next.js 14 (App Router, TypeScript) + TailwindCSS
- Quản lý State:     Zustand (Giỏ hàng & Session)
- Giao diện Admin:   Ant Design (AntD v5)
- In ấn & Thống kê:  react-to-print (In hóa đơn khổ A4) + Chart.js (Biểu đồ)
- Quản lý phiên bản: GitHub

3. DANH SÁCH TÀI KHOẢN DÙNG ĐỂ TEST VÀ DEMO HỆ THỐNG:
(Tất cả tài khoản đều có mật khẩu mặc định: 123456)
--------------------------------------------------------------------------------
Vai trò (Role)   | Tên đăng nhập | Email                 | Quyền hạn & Chức năng kiểm thử
-----------------+---------------+-----------------------+---------------------------------------------
1. Quản trị viên | admin         | admin@iphonestore.vn  | Toàn quyền quản trị tài khoản, cấu hình
2. Nhân viên     | nhanvien1     | nhanvien1@iphonestore.vn| Duyệt/hủy đơn, quản lý SP, in HĐ, thống kê
3. Nhân viên     | nhanvien2     | nhanvien2@iphonestore.vn| Quản lý kho, xử lý đơn, tra cứu giao dịch
4. Khách hàng    | khachhang1    | khachhang1@gmail.com  | Tìm kiếm SP, giỏ hàng, đặt hàng, xem đơn mua
5. Khách hàng    | khachhang2    | khachhang2@gmail.com  | Đặt đơn chuyển khoản, xem lịch sử mua sắm
6. Khách hàng    | khachhang3    | khachhang3@gmail.com  | Đặt đơn COD, kiểm tra tình trạng đơn hàng

4. CÁC TRƯỜNG HỢP NGHIỆP VỤ MẪU ĐÃ ĐƯỢC THIẾT LẬP SẴN TRONG CSDL:
--------------------------------------------------------------------------------
- TH1: Đơn hàng PENDING (#1) - Trạng thái CHO_XAC_NHAN, kho SP #7 chưa bị trừ, chưa có hóa đơn.
- TH2: Đơn hàng APPROVED (#2, #3) - Đã duyệt thành công, kho đã trừ chính xác, phát sinh hóa đơn ISSUED #1 và #2.
- TH3: Đơn hàng CANCELLED sau APPROVED (#4) - Hủy sau khi duyệt: kho đã hoàn trả đủ 2 máy SP #4, hóa đơn #3 chuyển sang trạng thái VOID.
- TH4: Đơn hàng CANCELLED khi PENDING (#5) - Hủy lúc chờ duyệt: kho giữ nguyên, không có hóa đơn.
- Doanh thu bán ròng trên Dashboard tự động loại trừ hóa đơn VOID (chỉ tính 80.470.000 VNĐ từ các hóa đơn ISSUED).

5. HƯỚNG DẪN CÀI ĐẶT VÀ KHỞI CHẠY HỆ THỐNG:
--------------------------------------------------------------------------------
Bước 1: Thiết lập CSDL PostgreSQL
- Tạo database tên: iphonestore_db
- Chạy toàn bộ script trong file: database_script.sql

Bước 2: Cài đặt và chạy Backend (NestJS)
- cd backend
- Cấu hình file .env:
  DATABASE_URL="postgresql://postgres:postgres@localhost:5432/iphonestore_db?schema=public"
  PORT=4000
- Cài đặt thư viện: npm install
- Sinh client Prisma: npx prisma generate
- Khởi chạy server: npm run start:dev
- Truy cập Swagger API Docs: http://localhost:4000/api/docs

Bước 3: Cài đặt và chạy Frontend (Next.js)
- cd frontend
- Cấu hình file .env.local:
  NEXT_PUBLIC_API_URL="http://localhost:4000/api"
- Cài đặt thư viện: npm install
- Khởi chạy frontend: npm run dev
- Truy cập giao diện:
  + Trang bán hàng khách hàng: http://localhost:3000
  + Trang nhân viên bán hàng:  http://localhost:3000/staff/dashboard
  + Trang tra cứu & in hóa đơn: http://localhost:3000/staff/invoices
  + Trang quản trị hệ thống:   http://localhost:3000/admin
================================================================================`,
      font: 'Courier New',
      size: 19,
      color: '334155',
    }),
  ]),
];

sections.push({ children: bodyChildren });

const doc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: 'Times New Roman',
          size: 23,
          color: '1E293B',
        },
      },
    },
  },
  sections,
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(OUTPUT_PATH, buffer);
  console.log('SUCCESS! Word report generated at:', OUTPUT_PATH);
  console.log('File size:', (buffer.length / 1024).toFixed(1), 'KB');
});
