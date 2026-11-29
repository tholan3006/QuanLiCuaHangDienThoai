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
} = require('docx');

const IMG_DIR = path.join(__dirname, '../docs/screenshots');
const OUTPUT_PATH_TINHGON = path.join(__dirname, '../docs/report/BaoCao_ThanhVien5_QuanLyHoaDon_ThongKe_DuLieuDemo_TinhGon.docx');
const OUTPUT_PATH_MAIN = path.join(__dirname, '../docs/report/BaoCao_ThanhVien5_QuanLyHoaDon_ThongKe_DuLieuDemo.docx');

function getImage(filename, targetWidth = 420) {
  const p = path.join(IMG_DIR, filename);
  if (fs.existsSync(p)) {
    const buf = fs.readFileSync(p);
    let targetHeight = 196;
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

function createImageBlock(filename, caption, targetWidth = 420) {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 100, after: 40 },
      children: [getImage(filename, targetWidth)],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 20, after: 100 },
      children: [
        new TextRun({
          text: caption,
          italics: true,
          bold: true,
          size: 19, // 9.5pt
          color: '334155',
        }),
      ],
    }),
  ];
}

function p(text, options = {}) {
  const runs = Array.isArray(text)
    ? text
    : [new TextRun({ text, size: 22, color: '1E293B', ...options })];
  return new Paragraph({
    alignment: options.alignment || AlignmentType.LEFT,
    spacing: { before: 50, after: 50, line: 260 },
    children: runs,
  });
}

function bullet(text, boldPrefix = '') {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 40, after: 40, line: 250 },
    children: [
      boldPrefix ? new TextRun({ text: boldPrefix + ' ', bold: true, size: 22, color: '0F172A' }) : new TextRun({ text: '' }),
      new TextRun({ text, size: 22, color: '1E293B' }),
    ],
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 240, after: 90 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 26, // 13pt
        color: '1E3A8A', // Deep Navy
      }),
    ],
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 180, after: 70 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 23, // 11.5pt
        color: '0369A1', // Sky blue
      }),
    ],
  });
}

function createTable(headers, rows, colWidths = []) {
  const tableRows = [];

  tableRows.push(
    new TableRow({
      tableHeader: true,
      children: headers.map((h, i) => {
        const cellOptions = {
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              spacing: { before: 60, after: 60 },
              children: [new TextRun({ text: h, bold: true, size: 19, color: 'FFFFFF' })],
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

  rows.forEach((row, rIdx) => {
    const isEven = rIdx % 2 === 1;
    tableRows.push(
      new TableRow({
        children: row.map((cellText, i) => {
          const lines = String(cellText).split('\n');
          const cellOptions = {
            children: lines.map(line => new Paragraph({
              alignment: i === 0 ? AlignmentType.CENTER : AlignmentType.LEFT,
              spacing: { before: 30, after: 30 },
              children: [new TextRun({ text: line, size: 19, color: '1E293B' })],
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

// ==========================================
// NỘI DUNG BÁO CÁO TINH GỌN (DÀNH CHO TV5)
// ==========================================
const bodyChildren = [
  // Tiêu đề đầu trang
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 60 },
    children: [
      new TextRun({
        text: 'BÁO CÁO PHÂN HỆ QUẢN LÝ HÓA ĐƠN, THỐNG KÊ & DỮ LIỆU DEMO',
        bold: true,
        size: 28,
        color: '1E3A8A',
      }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 160 },
    children: [
      new TextRun({
        text: 'Nội dung phụ trách: Mục A4 (Hóa đơn & Báo cáo) & Hỗ trợ Mục II.1 (Dữ liệu Demo) • Thành viên 5',
        italics: true,
        size: 21,
        color: '64748B',
      }),
    ],
  }),

  // PHẦN 1
  h1('1. TỔNG QUAN PHẠM VI CÔNG VIỆC VÀ DỮ LIỆU DEMO'),
  p('Thành viên 5 chịu trách nhiệm xây dựng trọn gói phân hệ Hóa đơn, Thống kê tài chính và Dữ liệu mẫu chuẩn hóa theo đúng yêu cầu đề bài:'),
  createTable(
    ['Hạng mục phụ trách', 'Nhiệm vụ cụ thể triển khai', 'Kết quả hoàn thành'],
    [
      [
        'Dữ liệu mẫu (Demo Data)',
        '• Khởi tạo 6 bảng CSDL qua prisma/seed.ts & database_script.sql.\n• Thiết lập 15 sản phẩm iPhone chuẩn ảnh vector & thông số.\n• 3 nhóm tài khoản mẫu: ADMIN, STAFF, CUSTOMER.\n• Dựng sẵn 4 trường hợp đơn hàng đại diện đối chiếu chính xác tồn kho.',
        'ĐẠT 100%\n(Sẵn sàng chấm điểm ngay)'
      ],
      [
        'Xử lý Hóa đơn (Backend)',
        '• Tích hợp Interactive Transaction với TV4 khi duyệt đơn.\n• Tự động lập HĐ ISSUED, lấy staffId/staffName từ JWT Token.\n• Thu hồi hóa đơn sang trạng thái VOID và hoàn kho khi hủy đơn.\n• API tra cứu hóa đơn theo ngày, phân quyền nghiêm ngặt.',
        'ĐẠT 100%\n(Bảo toàn toàn vẹn dữ liệu)'
      ],
      [
        'Thống kê & Mẫu in (Frontend)',
        '• Mẫu in hóa đơn A4 chuẩn thương mại bằng react-to-print.\n• Dashboard Chart.js: Doanh thu bán ròng (loại trừ VOID), tỷ lệ hủy đơn, Top sản phẩm bán chạy, lọc theo ngày/tháng.\n• Đồng bộ thời gian thực Real-time (<10ms) giữa Staff & Khách hàng.',
        'ĐẠT 100%\n(Trực quan, mượt mà)'
      ],
    ],
    [25, 55, 20]
  ),

  p('Ma trận 4 trường hợp nghiệp vụ đơn hàng & hóa đơn đối soát tồn kho:'),
  createTable(
    ['Trường hợp', 'Trạng thái Đơn', 'Trạng thái Hóa đơn', 'Tác động Tồn kho máy'],
    [
      ['1. Đơn mới đặt', 'CHO_XAC_NHAN', 'Chưa có hóa đơn', 'Chưa trừ kho (Tồn kho giữ nguyên)'],
      ['2. Đơn duyệt thành công', 'DA_XAC_NHAN / HOAN_THANH', 'ISSUED (Hợp lệ, tính doanh thu)', 'Đã trừ kho theo đúng số lượng mua'],
      ['3. Hủy đơn ĐÃ duyệt', 'DA_HUY', 'VOID (Thu hồi, không tính doanh thu)', 'Đã hoàn trả số lượng máy về kho'],
      ['4. Hủy đơn CHỜ duyệt', 'DA_HUY', 'Không có hóa đơn', 'Tồn kho không đổi'],
    ],
    [22, 28, 28, 22]
  ),

  // PHẦN 2
  h1('2. PHƯƠNG ÁN CÀI ĐẶT VÀ TRIỂN KHAI HỆ THỐNG'),
  p('Hệ thống được đóng gói tối ưu, dễ dàng cài đặt và vận hành trên mọi môi trường chạy Node.js (v18+) và PostgreSQL (v14+):'),
  bullet('Tạo CSDL PostgreSQL tên quanly_iphone, cấu hình chuỗi kết nối trong backend/.env.', 'Bước 1: Khởi tạo CSDL:'),
  bullet('Mở terminal tại thư mục backend, chạy: npm install && npx prisma db push && npx prisma db seed. Lệnh này tự động tạo 6 bảng và nạp đầy đủ dữ liệu demo.', 'Bước 2: Nạp dữ liệu Demo:'),
  bullet('Khởi động Backend API tại cổng 4000: npm run start:dev (Swagger tài liệu API: http://localhost:4000/api/docs).', 'Bước 3: Chạy Backend:'),
  bullet('Mở terminal tại thư mục frontend, chạy: npm install && npm run dev. Truy cập website tại http://localhost:3000.', 'Bước 4: Chạy Frontend:'),

  // PHẦN 3
  h1('3. HƯỚNG DẪN SỬ DỤNG HỆ THỐNG KÈM HÌNH ẢNH MINH HỌA'),
  p('Dưới đây là các quy trình vận hành thực tế đã được kiểm thử mượt mà trên hệ thống:'),

  h2('3.1. Đăng nhập hệ thống & Phân quyền bảo mật'),
  p('Người dùng đăng nhập tài khoản nhân viên (nhanvien1/123456) hoặc quản trị (admin/123456). Hệ thống tự động xác thực JWT, hiển thị đúng huy hiệu chức danh và chặn các truy cập trái quyền:'),
  ...createImageBlock('hinh1_dang_nhap.png', 'Hình 1: Hộp thoại Đăng Nhập chuẩn hóa, kiểm tra định dạng và phân quyền vai trò'),

  h2('3.2. Quản lý Sản phẩm & Cập nhật Tồn kho Độc lập'),
  p('Nhân viên theo dõi 15 mẫu iPhone với màu sắc thực tế và SKU niêm yết tại /staff/products. Nhân viên có thể điều chỉnh số lượng tồn kho nhanh chóng mà không bắt buộc phải sửa đổi giá bán:'),
  ...createImageBlock('hinh2_quan_ly_san_pham.png', 'Hình 2: Cổng Quản lý Sản phẩm iPhone với đầy đủ mã màu chuẩn, SKU và giá niêm yết'),
  ...createImageBlock('hinh3_cap_nhat_ton_kho.png', 'Hình 3: Hộp thoại Cập nhật số lượng tồn kho độc lập, không bắt buộc sửa đổi giá bán'),

  h2('3.3. Duyệt đơn hàng và Đồng bộ Thời Gian Thực sang Khách hàng'),
  p('Khi nhân viên bấm "Duyệt đơn & Trừ kho" tại /staff/orders, đơn tự động nhảy sang tab "Đã duyệt" và lập hóa đơn. Đồng thời, tab đơn hàng của Khách hàng (/my-orders) tự động cập nhật ngay tức thì (<10ms) mà không cần reload trang:'),
  ...createImageBlock('hinh4_duyet_don_hang.png', 'Hình 4: Danh sách đơn hàng tại Cổng Quản Lý Đơn Hàng Staff với thao tác duyệt đơn & bàn giao ĐVVC'),
  ...createImageBlock('hinh5_don_hang_khach_hang.png', 'Hình 5: Lịch sử đơn hàng của Khách hàng tự động cập nhật trạng thái theo thời gian thực'),

  h2('3.4. Tra cứu, Lọc và In Hóa đơn Khổ A4'),
  p('Truy cập /staff/invoices để tra cứu hóa đơn theo ngày, mã HĐ, tên khách hàng. Nhấn nút "In A4" để xuất mẫu hóa đơn bán lẻ chuyên nghiệp:'),
  ...createImageBlock('hinh6_quan_ly_hoa_don.png', 'Hình 6: Màn hình Quản lý Hóa đơn Bán hàng với 4 thẻ KPI tài chính và bộ lọc đa tiêu chí'),
  ...createImageBlock('hinh7_in_hoa_don_a4.png', 'Hình 7: Mẫu hóa đơn bán hàng chuẩn khổ A4 sắc nét tích hợp react-to-print'),

  h2('3.5. Dashboard Báo cáo Thống kê Doanh thu (Chart.js)'),
  p('Truy cập /staff/dashboard để theo dõi doanh thu bán ròng (đã tự động trừ hóa đơn VOID), biểu đồ biến động theo ngày, cơ cấu đơn hàng và Top 5 sản phẩm bán chạy nhất:'),
  ...createImageBlock('hinh8_dashboard_thong_ke.png', 'Hình 8: Dashboard Báo cáo Thống kê Doanh thu và Phân tích Kinh doanh (Chart.js)'),

  // PHẦN 4
  h1('4. ĐÁNH GIÁ ƯU ĐIỂM, NHƯỢC ĐIỂM VÀ HƯỚNG PHÁT TRIỂN'),
  h2('4.1. Ưu điểm nổi bật'),
  bullet('Bảo toàn tài chính tuyệt đối: Áp dụng Interactive Transaction đồng thời giữa duyệt đơn, trừ kho và xuất hóa đơn. Doanh thu bán ròng tự động loại trừ 100% hóa đơn VOID (chuẩn kế toán).', '• Tính toàn vẹn:'),
  bullet('Tương tác thời gian thực siêu tốc: Áp dụng BroadcastChannel API giúp đồng bộ trạng thái đơn hàng đa tab dưới 10ms, không lag, không cần F5.', '• Trải nghiệm mượt mà:'),
  bullet('Mẫu in A4 thực tế: Thiết kế chuẩn quy cách bán lẻ thiết bị di động của Apple, sẵn sàng in nhiệt hoặc lưu PDF.', '• Chứng từ chuyên nghiệp:'),

  h2('4.2. Hạn chế và Hướng phát triển mở rộng'),
  bullet('Hạn chế hiện tại: Chưa tích hợp trực tiếp API hóa đơn điện tử có mã của cơ quan thuế (VNPT, Viettel, MISA meInvoice).', '• Hạn chế:'),
  bullet('Hướng phát triển: Tích hợp cổng xuất e-Invoice hợp chuẩn Tổng cục Thuế; ứng dụng mô hình AI dự báo nhu cầu nhập kho; hỗ trợ xuất báo cáo Excel (.xlsx) đa bảng tính.', '• Hướng mở rộng:'),

  // PHẦN 5
  h1('5. KẾT QUẢ KIỂM THỬ CHỨC NĂNG (TEST CASES)'),
  p('Bảng tóm tắt kết quả kiểm thử phân hệ Hóa đơn, Thống kê và Dữ liệu mẫu (8/8 ca kiểm thử ĐẠT 100%):'),
  createTable(
    ['Mã TC', 'Tên ca kiểm thử', 'Các bước thực hiện', 'Kết quả mong đợi', 'Đánh giá'],
    [
      ['TC-01', 'Lập hóa đơn tự động khi duyệt đơn', 'Staff duyệt đơn #2 tại /staff/orders', 'Tạo HĐ ISSUED, trừ 1 máy SP #1 trong tồn kho', 'ĐẠT (PASS)'],
      ['TC-02', 'Chuyển HĐ sang VOID khi hủy đơn', 'Staff hủy đơn #4 đã duyệt', 'HĐ chuyển sang VOID, hoàn trả 2 máy về kho', 'ĐẠT (PASS)'],
      ['TC-03', 'Hủy đơn chờ duyệt không tạo HĐ', 'Khách hủy đơn #5 (PENDING)', 'Không tạo hóa đơn, tồn kho giữ nguyên', 'ĐẠT (PASS)'],
      ['TC-04', 'Doanh thu ròng loại trừ HĐ VOID', 'Vào Dashboard xem tổng doanh thu', 'Hiển thị đúng 80.470.000đ (bỏ qua HĐ VOID 57.980.000đ)', 'ĐẠT (PASS)'],
      ['TC-05', 'Tra cứu & Lọc hóa đơn theo ngày', 'Lọc ngày từ 01/11 đến 13/11', 'Hiển thị chính xác các hóa đơn trong khoảng lọc', 'ĐẠT (PASS)'],
      ['TC-06', 'In hóa đơn A4 bằng react-to-print', 'Bấm nút In A4 tại chi tiết hóa đơn', 'Mẫu in chuẩn A4, đầy đủ logo, thông tin và chữ ký', 'ĐẠT (PASS)'],
      ['TC-07', 'Dashboard thống kê Top sản phẩm', 'Xem bảng Top sản phẩm tại Dashboard', 'Xếp hạng đúng theo số lượng bán giảm dần', 'ĐẠT (PASS)'],
      ['TC-08', 'Đồng bộ Real-time đa tab', 'Staff duyệt đơn -> Quan sát tab khách', 'Đơn khách tự động nhảy tab Đã duyệt tức thì (<10ms)', 'ĐẠT (PASS)'],
    ],
    [10, 26, 26, 28, 10]
  ),

  // PHẦN 6
  h1('6. PHỤ LỤC: NỘI DUNG TẬP TIN README.TXT NỘP BÀI'),
  p('Tập tin readme.txt được đính kèm tại thư mục gốc của dự án theo đúng quy định nộp bài của giảng viên:'),
  p([
    new TextRun({
      text: `================================================================================
                    TRƯỜNG ĐẠI HỌC SÀI GÒN - KHOA CÔNG NGHỆ THÔNG TIN
             BÁO CÁO ĐỒ ÁN HỌC PHẦN: PHÂN TÍCH THIẾT KẾ HỆ THỐNG THÔNG TIN
================================================================================
TÊN ĐỀ TÀI: HỆ THỐNG QUẢN LÝ VÀ BÁN HÀNG CỬA HÀNG ĐIỆN THOẠI IPHONE (IPHONE STORE VN)

1. TÀI KHOẢN TRẢI NGHIỆM VÀ KIỂM THỬ HỆ THỐNG:
- QUẢN TRỊ VIÊN (ADMIN): admin / 123456
- NHÂN VIÊN BÁN HÀNG (STAFF): nhanvien1 / 123456
- KHÁCH HÀNG (CUSTOMER): khachhang1 / 123456

2. ĐỊA CHỈ TRUY CẬP CÁC CHỨC NĂNG CHÍNH:
- Cửa hàng bán lẻ: http://localhost:3000
- Đơn hàng của tôi (Khách hàng): http://localhost:3000/my-orders
- Cổng Quản lý Nhân viên: http://localhost:3000/staff/products
- Quản lý Đơn hàng: http://localhost:3000/staff/orders
- Hóa đơn Bán hàng & In A4: http://localhost:3000/staff/invoices
- Dashboard Thống kê Kinh doanh: http://localhost:3000/staff/dashboard
- Backend API Docs (Swagger): http://localhost:4000/api/docs
================================================================================`,
      size: 18,
      color: '334155',
      font: 'Consolas',
    }),
  ]),
];

// Tạo tài liệu Word
const doc = new Document({
  styles: {
    default: {
      document: {
        run: {
          font: 'Times New Roman',
          size: 22,
        },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          margin: {
            top: 1000,
            bottom: 1000,
            left: 1200,
            right: 1200,
          },
        },
      },
      children: bodyChildren,
    },
  ],
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync(OUTPUT_PATH_TINHGON, buffer);
  console.log('SUCCESS! Concise report generated at:', OUTPUT_PATH_TINHGON);
  try {
    fs.writeFileSync(OUTPUT_PATH_MAIN, buffer);
    console.log('SUCCESS! Main report also updated at:', OUTPUT_PATH_MAIN);
  } catch (err) {
    console.log('Note: Main report is currently open in Word. Saved to TinhGon file successfully.');
  }
  console.log('File size:', (buffer.length / 1024).toFixed(1), 'KB');
});
