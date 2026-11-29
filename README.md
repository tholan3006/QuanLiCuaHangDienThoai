# iStore — Hệ Thống Quản Lý Bán iPhone

Ứng dụng web full-stack phục vụ quản lý cửa hàng và bán lẻ điện thoại iPhone chính hãng, bao gồm Cổng mua sắm khách hàng (**Storefront**), Cổng vận hành nhân viên (**Staff Portal**) và Cổng quản trị hệ thống (**Admin Portal**).

---

## Tính năng chính

### 1. Cổng Mua Sắm Khách Hàng (Storefront)
- **Trang chủ & Danh mục:** Trình chiếu sản phẩm nổi bật, phân loại theo dòng máy (iPhone 16, 15, 14, 13 Series).
- **Tìm kiếm & Bộ lọc tức thì:** Gợi ý tìm kiếm trực tiếp (Autocomplete) theo tên, màu sắc, mã SKU; lọc theo dòng máy, dung lượng (128GB–1TB) và khoảng giá. Tự động ẩn sản phẩm ngừng kinh doanh.
- **Chi tiết sản phẩm & Biến thể:** Chọn dung lượng và màu sắc tương ứng theo từng biến thể, hiển thị giá niêm yết và tồn kho theo thời gian thực, khóa tăng số lượng vượt tồn kho.
- **Đa ngôn ngữ (VI / EN):** Chuyển đổi ngôn ngữ giao diện và tên màu sắc sản phẩm.
- **Giỏ hàng & Đặt hàng (Checkout):** Lưu trữ giỏ hàng bền vững trên `localStorage`, đối chiếu giá và tồn kho trực tiếp từ API trước khi tạo đơn, hỗ trợ thanh toán tiền mặt (COD) và chuyển khoản VietQR.
- **Lịch sử đơn hàng:** Theo dõi trạng thái đơn hàng và hủy đơn khi còn ở trạng thái chờ xác nhận.

### 2. Cổng Nhân Viên (Staff Portal)
- **Quản lý Danh mục & Sản phẩm:** Thêm/sửa thông tin sản phẩm, quản lý biến thể màu sắc/dung lượng/SKU, cập nhật giá bán và tồn kho, ẩn/khôi phục sản phẩm (Soft Delete).
- **Quản lý & Duyệt Đơn hàng:** Duyệt đơn hàng (tự động trừ tồn kho và phát hành hóa đơn) hoặc hủy đơn (tự động hoàn trả tồn kho và đánh dấu hóa đơn `VOID`).
- **Hóa đơn Bán hàng:** Tra cứu, lọc hóa đơn theo ngày/trạng thái (`ISSUED`, `VOID`) và in hóa đơn khổ chuẩn A4.
- **Báo cáo & Thống kê:** Thống kê doanh thu bán ròng (loại trừ hóa đơn đã hủy), biểu đồ biến động doanh thu theo thời gian, top sản phẩm bán chạy và tỷ lệ hủy đơn.

### 3. Cổng Quản Trị Hệ Thống (Admin Portal)
- **Tổng quan hệ thống:** Thống kê nhanh số lượng tài khoản theo vai trò, tình trạng bảo mật, tồn kho và đơn hàng.
- **Quản lý Tài khoản & Phân quyền (RBAC):** Tạo tài khoản mới, phân quyền (`ADMIN`, `NHAN_VIEN`, `KHACH_HANG`), khóa hoặc mở khóa tài khoản.

---

## Công nghệ sử dụng

| Thành phần | Công nghệ |
| :--- | :--- |
| **Frontend** | Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Ant Design, Zustand, Chart.js, `react-to-print` |
| **Backend** | NestJS, TypeScript, RESTful API, JWT Authentication, Passport, Swagger (OpenAPI) |
| **Database** | PostgreSQL 16, Prisma ORM |
| **Container** | Docker, Docker Compose |

---

## Cấu trúc dự án

```text
QuanLiCuaHangDienThoai/
├── backend/
│   ├── prisma/
│   │   ├── migrations/             # Lịch sử migration CSDL
│   │   ├── schema.prisma           # Lược đồ 13 bảng dữ liệu
│   │   └── seed.ts                 # Khởi tạo dữ liệu mẫu
│   ├── src/
│   │   ├── auth/                   # Đăng ký, đăng nhập, JWT
│   │   ├── users/                  # Quản lý tài khoản & phân quyền
│   │   ├── catalog/                # Quản lý danh mục & sản phẩm
│   │   ├── orders/                 # Quản lý đơn hàng & cập nhật tồn kho
│   │   ├── invoices/               # Quản lý hóa đơn bán hàng
│   │   ├── reports/                # Thống kê & báo cáo doanh thu
│   │   ├── common/                 # Guards, decorators, filters dùng chung
│   │   ├── prisma/                 # Prisma Service
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/                     # Hình ảnh sản phẩm & logo iStore
│   ├── app/
│   │   ├── (auth)/                 # Đăng nhập, đăng ký
│   │   ├── (store)/                # Trang chủ, danh sách, chi tiết, giỏ hàng, thanh toán
│   │   ├── (account)/              # Lịch sử đơn hàng khách hàng
│   │   ├── admin/                  # Admin Portal (/admin, /admin/users)
│   │   ├── staff/                  # Staff Portal (/staff/products, orders, invoices, dashboard)
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/                 # UI Components (store, admin, staff, shared)
│   ├── contexts/                   # LanguageContext (VI / EN)
│   ├── services/                   # API Client Services
│   ├── stores/                     # Zustand Store (giỏ hàng)
│   ├── lib/                        # HTTP Client cấu hình chung
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── docs/                           # Tài liệu thiết kế, sơ đồ và kiểm thử
├── database_script.sql             # Script khởi tạo CSDL & dữ liệu mẫu thuần SQL
├── docker-compose.yml              # Cấu hình chạy toàn bộ hệ thống với Docker
└── README.md
```

---

## Hướng dẫn cài đặt & khởi chạy

### Cách 1: Chạy bằng Docker Compose (Khuyên dùng)

Yêu cầu máy đã cài và bật **Docker Desktop**. Tại thư mục gốc dự án, chạy:

```bash
docker compose up -d --build
```

Hệ thống sẽ tự động khởi tạo:
- **PostgreSQL** (`istore-postgres`) tại cổng `5432`
- **Backend API** (`istore-backend`) tại cổng `4000` *(tự đồng bộ schema Prisma và seed dữ liệu mẫu khi DB trống)*
- **Frontend Web** (`istore-frontend`) tại cổng `3000`

Các lệnh quản lý nhanh:
```bash
docker compose up -d        # Khởi động lại hệ thống
docker compose down         # Dừng và gỡ các container
```

---

### Cách 2: Cài đặt & chạy thủ công (Local Development)

Yêu cầu: **Node.js >= 20** và **PostgreSQL >= 15**.

#### 1. Khởi tạo Cơ sở dữ liệu & Backend
```bash
cd backend
cp .env.example .env
# Cập nhật DATABASE_URL trong backend/.env cho khớp với PostgreSQL trên máy

npm install
npm run prisma:generate
npx prisma db push
npm run prisma:seed
npm run start:dev
```
- REST API: `http://localhost:4000/api`
- Swagger Docs: `http://localhost:4000/api/docs`

*(Ngoài ra có thể import trực tiếp file `database_script.sql` vào DBeaver hoặc pgAdmin để tạo 13 bảng và dữ liệu mẫu.)*

#### 2. Chạy Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
- Web Application: `http://localhost:3000`

---

## Đường dẫn truy cập & Tài khoản mẫu

### Đường dẫn chính

| Phân hệ | Đường dẫn | Mô tả |
| :--- | :--- | :--- |
| **Storefront** | `http://localhost:3000` | Trang chủ cửa hàng |
| **Sản phẩm** | `http://localhost:3000/products` | Danh sách, tìm kiếm & bộ lọc iPhone |
| **Chi tiết** | `http://localhost:3000/products/1` | Chi tiết sản phẩm & chọn biến thể |
| **Giỏ hàng** | `http://localhost:3000/cart` | Quản lý giỏ hàng |
| **Thanh toán** | `http://localhost:3000/checkout` | Xác nhận & đặt đơn hàng |
| **Đơn của tôi** | `http://localhost:3000/my-orders` | Lịch sử đặt hàng của khách |
| **Staff - Sản phẩm** | `http://localhost:3000/staff/products` | Quản lý sản phẩm & tồn kho |
| **Staff - Đơn hàng** | `http://localhost:3000/staff/orders` | Duyệt & hủy đơn hàng |
| **Staff - Hóa đơn** | `http://localhost:3000/staff/invoices` | Quản lý & in hóa đơn A4 |
| **Staff - Thống kê** | `http://localhost:3000/staff/dashboard` | Biểu đồ doanh thu & báo cáo |
| **Admin Portal** | `http://localhost:3000/admin` | Tổng quan quản trị hệ thống |
| **Admin - Tài khoản** | `http://localhost:3000/admin/users` | Quản lý tài khoản & phân quyền |

### Tài khoản mẫu (Mật khẩu chung: `123456`)

| Vai trò | Tên đăng nhập | Quyền hạn |
| :--- | :--- | :--- |
| **Quản trị viên (`ADMIN`)** | `admin` | Truy cập Admin Portal (`/admin`, `/admin/users`) và các trang nghiệp vụ |
| **Nhân viên (`NHAN_VIEN`)** | `nhanvien1` | Truy cập Staff Portal (`/staff/*`) |
| **Khách hàng (`KHACH_HANG`)** | `khachhang1`, `khachhang2`, `khachhang3` | Mua hàng, giỏ hàng, đặt đơn và xem lịch sử đơn hàng |

> **Lưu ý phân quyền (RBAC):** Tài khoản `ADMIN` và `NHAN_VIEN` không thực hiện mua hàng trên Storefront; hệ thống tự động ẩn giỏ hàng và điều hướng về cổng quản trị tương ứng.
