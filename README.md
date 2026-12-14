# Coffee Shop — Full-Stack E-Commerce Platform

Ứng dụng web thương mại điện tử bán cà phê và phụ kiện pha chế, xây dựng theo kiến trúc **Client–Server tách biệt** (React + Vite SPA ở Frontend và Node.js + Express REST API ở Backend), sử dụng cơ sở dữ liệu quan hệ **MySQL / TiDB Cloud**, hỗ trợ phân quyền chi tiết theo **RBAC (Role-Based Access Control)** và tích hợp thanh toán trực tuyến **VNPay Sandbox**.

---

## Mục lục

1. [Tổng quan chức năng](#1-tổng-quan-chức-năng)
2. [Công nghệ sử dụng](#2-công-nghệ-sử-dụng)
3. [Cấu trúc thư mục](#3-cấu-trúc-thư-mục)
4. [Cơ sở dữ liệu](#4-cơ-sở-dữ-liệu)
5. [Xác thực & Bảo mật](#5-xác-thực--bảo-mật)
6. [Hệ thống Phân quyền (RBAC)](#6-hệ-thống-phân-quyền-rbac)
7. [Luồng Thanh toán (COD & VNPay)](#7-luồng-thanh-toán-cod--vnpay)
8. [Danh sách API Endpoints](#8-danh-sách-api-endpoints)
9. [Các trang & Route Frontend](#9-các-trang--route-frontend)
10. [Hướng dẫn chạy Local & Deploy Vercel](#10-hướng-dẫn-chạy-local--deploy-vercel)

---

## 1. Tổng quan chức năng

### Dành cho Khách hàng (Storefront)
- **Trang chủ & Giới thiệu**: Trình bày sản phẩm nổi bật, danh mục, phương pháp pha chế, thương hiệu đối tác.
- **Danh mục & Tìm kiếm sản phẩm**: Lọc theo nhiều danh mục, thương hiệu, khoảng giá, sắp xếp (`newest`, `price_asc`, `price_desc`, `name_asc`), tìm kiếm theo từ khóa (`onChange` debounce ở header & trang danh sách).
- **Chi tiết sản phẩm**: Xem thư viện ảnh, chọn biến thể (`variant` theo trọng lượng/kiểu xay), kiểm tra tồn kho, xem sản phẩm liên quan.
- **Đánh giá sản phẩm**: Xem đánh giá, thống kê sao; khách hàng đã mua hàng (`COMPLETED`) có thể tạo/sửa/xóa đánh giá của chính mình.
- **Giỏ hàng & Đặt hàng**: Quản lý giỏ hàng theo biến thể, chọn sản phẩm thanh toán, đặt hàng **COD** hoặc **VNPay**.
- **Tài khoản cá nhân**: Đăng ký, đăng nhập, quên mật khẩu qua OTP email, đổi mật khẩu, cập nhật hồ sơ, theo dõi lịch sử & hủy đơn hàng đang `PENDING`.

### Dành cho Quản trị viên & Nhân viên (`/manager`)
- **Dashboard thống kê**: Doanh thu theo ngày/tháng, KPI đơn hàng/người dùng, top sản phẩm bán chạy, phân bố đơn theo khu vực.
- **Quản lý Vai trò & Phân quyền (`SUPER_ADMIN`)**: Tạo/sửa/xóa vai trò tùy chỉnh, gán tập quyền theo module, bảo vệ vai trò hệ thống.
- **Quản lý Người dùng**: Tìm kiếm, lọc theo vai trò/trạng thái, xem chi tiết, sửa thông tin, khóa/mở khóa/vô hiệu hóa tài khoản, phân vai trò.
- **Quản lý Sản phẩm & Biến thể**: CRUD sản phẩm, biến thể, điều chỉnh tồn kho, upload đa ảnh lên Cloudinary.
- **Quản lý Danh mục & Thương hiệu**: CRUD danh mục, thương hiệu, lọc trạng thái, upload logo/ảnh.
- **Quản lý Đơn hàng**: Xem danh sách, chi tiết đơn hàng, cập nhật trạng thái (`PENDING → CONFIRMED → SHIPPING → COMPLETED / CANCELLED`), tự động hoàn tồn kho khi hủy đơn.
- **Kiểm duyệt Đánh giá**: Lọc theo sao/trạng thái/thời gian, ẩn/hiện hoặc xóa đánh giá vi phạm.

---

## 2. Công nghệ sử dụng

### Backend (`Backend/`)
| Thành phần | Công nghệ & Phiên bản |
|---|---|
| Runtime | Node.js (CommonJS) |
| Framework | Express `^5.3.0` |
| Database & Driver | MySQL / TiDB Cloud (`mysql2 ^3.24.6` với Connection Pool & Transaction) |
| Xác thực | `jsonwebtoken ^9.0.3` (Access + Refresh Token), `bcryptjs ^3.0.3`, `cookie-parser ^1.4.7` |
| Bảo mật | `helmet ^8.3.0`, `cors ^2.8.6`, `express-rate-limit ^8.7.4` |
| Upload ảnh | `multer ^2.5.0` + `cloudinary ^2.11.0` |
| Gửi Email OTP | `nodemailer ^10.4.0` |
| Thanh toán | VNPay Gateway v2.1.0 (HMAC-SHA512 qua module `crypto` chuẩn của Node.js) |
| Deploy | Vercel Serverless (`@vercel/node`) |

### Frontend (`Frontend/`)
| Thành phần | Công nghệ & Phiên bản |
|---|---|
| Core | React `^19.2.8` + Vite `^8.3.0` |
| Routing | `react-router-dom ^7.18.4` (kết hợp `React.lazy` & `Suspense` code-splitting) |
| State Management | `@reduxjs/toolkit ^2.13.0`, `react-redux ^9.3.0` |
| HTTP Client | `axios ^1.20.0` (Interceptors tự động refresh token) |
| Styling & UI | Tailwind CSS `^4.3.5`, Bootstrap `^5.3.8`, `@primereact/ui ^11.2.2`, `primereact ^10.9.1`, `@base-ui/react ^1.9.0` |
| Icons & Animation | `lucide-react ^1.57.0`, `primeicons ^8.0.2`, `@fortawesome/fontawesome-free ^7.3.1`, `gsap ^3.15.1` |
| Form & Validation | `react-hook-form ^7.90.0`, `zod ^4.6.7` |
| Deploy | Vercel Static + API Rewrite Proxy (`vercel.json`) |

---

## 3. Cấu trúc thư mục

```text
Coffee_Shop/
├── Backend/
│   ├── server.js                      # Entry point Express app (local & Vercel serverless)
│   ├── vercel.json                    # Cấu hình build/route cho Vercel
│   ├── package.json
│   └── src/
│       ├── config/
│       │   ├── cloudinary.js          # Cấu hình Cloudinary SDK
│       │   └── database.js            # MySQL/TiDB connection pool (TLS, keep-alive)
│       ├── constants/
│       │   └── permission.js          # Định nghĩa 15 permissions và 5 system roles
│       ├── controller/                # Tiếp nhận request, validate cơ bản, trả response
│       │   ├── auth.controller.js
│       │   ├── brand.controller.js
│       │   ├── cart.controller.js
│       │   ├── category.controller.js
│       │   ├── checkout.controller.js
│       │   ├── dashboard.controller.js
│       │   ├── order.controller.js
│       │   ├── payment.controller.js
│       │   ├── product.controller.js
│       │   ├── review.controller.js
│       │   ├── reviewAdmin.controller.js
│       │   ├── role.controller.js
│       │   ├── upload.controller.js
│       │   └── user.controller.js
│       ├── middleware/
│       │   ├── auth.middleware.js     # authenticate, requireRole, authorize
│       │   ├── errorHandler.js        # Xử lý lỗi tập trung (AppError, MySQL, Multer)
│       │   └── upload.middleware.js   # Multer memoryStorage & filter định dạng ảnh
│       ├── models/                    # Truy vấn SQL thuần (Prepared Statements)
│       │   ├── brand.model.js
│       │   ├── cart.model.js
│       │   ├── category.model.js
│       │   ├── checkout.model.js
│       │   ├── commerce.model.js
│       │   ├── dashboardModel.js
│       │   ├── image.model.js
│       │   ├── order.model.js
│       │   ├── passwordReset.model.js
│       │   ├── payment.model.js
│       │   ├── permission.model.js
│       │   ├── product.model.js
│       │   ├── refreshToken.model.js
│       │   ├── review.model.js
│       │   ├── role.model.js
│       │   └── user.model.js
│       ├── routes/                    # Định tuyến & gắn middleware phân quyền
│       │   ├── admin.routes.js
│       │   ├── auth.routes.js
│       │   ├── brand.routes.js
│       │   ├── cart.routes.js
│       │   ├── category.routes.js
│       │   ├── checkout.routes.js
│       │   ├── manager.routes.js
│       │   ├── order.routes.js
│       │   ├── payment.routes.js
│       │   └── public.routes.js
│       ├── scripts/
│       │   ├── promote-super-admin.js # Script nâng quyền SUPER_ADMIN
│       │   └── seedPermissions.js     # Đồng bộ permissions & roles vào DB
│       ├── services/                  # Xử lý nghiệp vụ & Transaction
│       │   ├── auth.service.js
│       │   ├── brand.service.js
│       │   ├── cart.service.js
│       │   ├── category.service.js
│       │   ├── checkout.service.js
│       │   ├── order.service.js
│       │   ├── payment.service.js
│       │   ├── permission.service.js  # Cache permission in-memory (TTL 60s)
│       │   ├── product.service.js
│       │   ├── review.service.js
│       │   ├── reviewAdmin.service.js
│       │   └── user.service.js
│       └── utils/
│           ├── AppError.js
│           ├── checkoutValidation.js
│           ├── jwt.js
│           ├── mailer.js
│           ├── money.js
│           ├── orderMoney.js
│           ├── transaction.js
│           └── vnpay.js               # Ký & xác thực chữ ký VNPay HMAC-SHA512
│
└── Frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── vercel.json                    # Rewrite /api/* sang Backend + SPA fallback
    └── src/
        ├── main.jsx                   # Khởi tạo Redux Store & khôi phục phiên đăng nhập
        ├── App.jsx                    # Khai báo routes, lazy loading, ProtectedRoute
        ├── index.css
        ├── assets/                    # Hình ảnh giao diện & logo thương hiệu
        ├── components/                # UI tái sử dụng (Card, CartItemRow, Stars, Modal...)
        ├── hooks/
        │   ├── useAuth.js             # Hook lấy user & kiểm tra hasPermission(...)
        │   └── UserContext.jsx
        ├── layouts/
        │   ├── accountlayout/         # Layout trang tài khoản cá nhân
        │   ├── main/                  # Layout chính (Header, Search, Cart badge, Footer)
        │   └── manager/               # Layout quản trị (Sidebar lọc động theo quyền)
        ├── pages/
        │   ├── Account/               # Profile, Order, InformationPesonal, ChangePassword
        │   ├── Homepage/              # Trang chủ
        │   ├── introduce/             # Trang giới thiệu
        │   ├── manager/               # Dashboard, Role, User, Product, Order, Brand, Category, Review
        │   ├── Cart.jsx
        │   ├── Checkout.jsx
        │   ├── Forbidden.jsx          # Trang 403
        │   ├── ForgotPassword.jsx
        │   ├── Login.jsx
        │   ├── ProductDetail.jsx
        │   ├── ProductList.jsx
        │   ├── Register.jsx
        │   ├── ResetPassword.jsx
        │   └── VnpayReturn.jsx        # Trang kết quả thanh toán VNPay
        ├── redux/
        │   ├── store.js
        │   └── slices/                # auth, cart, products, reviews, manager*
        └── util/                      # axios.js, format.js, image.js, product.js, roles.js, upload.js
```

---

## 4. Cơ sở dữ liệu

Hệ thống sử dụng **16 bảng** trên MySQL / TiDB:

- **Người dùng & Phân quyền**: `users`, `roles`, `permissions`, `role_permissions`, `refresh_tokens`, `password_reset_otps`
- **Danh mục & Sản phẩm**: `categories`, `brands`, `products`, `product_variants`
- **Giỏ hàng & Đánh giá**: `carts`, `cart_items`, `reviews`
- **Đơn hàng & Thanh toán**: `orders`, `order_items`, `payments`

### Quan hệ chính
- `users.role_id → roles.id` (N-1)
- `role_permissions (role_id, permission_id)` nối N-N giữa `roles` và `permissions`
- `products.category_id → categories.id`, `products.brand_id → brands.id`
- `product_variants.product_id → products.id` (1-N)
- `carts.user_id → users.id`, `cart_items.cart_id → carts.id`, `cart_items.variant_id → product_variants.id`
- `orders.user_id → users.id`, `order_items.order_id → orders.id`, `order_items.variant_id → product_variants.id`
- `payments.order_id → orders.id` (`payment_method`: `COD | BANK_TRANSFER | E_WALLET`, `payment_status`: `UNPAID | PAID | FAILED | REFUNDED`)
- `reviews.user_id → users.id`, `reviews.product_id → products.id`

---

## 5. Xác thực & Bảo mật

- **Access Token (JWT)**: Lưu trong biến in-memory ở `Frontend/src/util/axios.js` (không lưu `localStorage`), tự động đính kèm qua `Authorization: Bearer <token>`.
- **Refresh Token**: Lưu trong **HttpOnly Cookie** (`refreshToken`, path `/api/auth`), hỗ trợ **Token Rotation** (mỗi lần refresh sẽ thu hồi token cũ và cấp cặp token mới) và tự động cấu hình `SameSite=None; Secure` trên môi trường HTTPS/Vercel.
- **Khôi phục phiên**: Khi tải lại trang, `main.jsx` kiểm tra cờ `hasSession` để gọi `POST /api/auth/refresh` và `GET /api/auth/me`.
- **Quên mật khẩu**: Gửi mã OTP 6 số qua email (hết hạn ngắn), giới hạn tần suất request bằng `express-rate-limit`.
- **Chống SQL Injection**: Toàn bộ truy vấn SQL dùng parameterized queries (`?`), escape wildcard `LIKE` (`[\\%_]`), và kiểm tra whitelist qua `Object.hasOwn` đối với tham số `ORDER BY`.

---

## 6. Hệ thống Phân quyền (RBAC)

### 5 Vai trò hệ thống (`Backend/src/constants/permission.js`)
| Vai trò | Mô tả |
|---|---|
| `SUPER_ADMIN` | Toàn quyền hệ thống, bao gồm quản lý vai trò & cấu trúc phân quyền |
| `ADMIN` | Toàn quyền vận hành cửa hàng và quản lý người dùng (trừ `role:manage`, `permission:manage`) |
| `MANAGER` | Quản lý sản phẩm, đơn hàng, danh mục, thương hiệu, đánh giá, xem dashboard & xem user |
| `STAFF_SALE` | Nhân viên bán hàng & xử lý đơn hàng (`product:read/update/stock`, `order:read/update_status`, `dashboard:view`) |
| `CUSTOMER` | Khách hàng mua sắm |

### 15 Quyền (`permissions`)
- **PRODUCT**: `product:read`, `product:create`, `product:update`, `product:delete`, `product:stock`
- **ORDER**: `order:read`, `order:update_status`
- **USER**: `user:read`, `user:manage`
- **ROLE & PERMISSION**: `role:manage`, `permission:manage`
- **KHÁC**: `dashboard:view`, `category:manage`, `brand:manage`, `review:manage`

### Bảo vệ 2 lớp
- **Backend**: Kiểm tra thực tế qua middleware `authenticate`, `authorize(...)`, `requireRole(...)`.
- **Frontend**: Sidebar trong `ManagerLayout.jsx` chỉ hiển thị các mục mà người dùng có quyền; từng route con trong `App.jsx` được bọc `ProtectedRoute` để chặn truy cập URL trái phép (`/403`).

---

## 7. Luồng Thanh toán (COD & VNPay)

### Thanh toán COD
1. Khách hàng chọn `COD` tại `/checkout` → gửi `POST /api/orders`.
2. Backend khóa giỏ hàng & biến thể trong **Database Transaction**, kiểm tra trạng thái sản phẩm/danh mục/thương hiệu/tồn kho, tạo đơn (`PENDING`), tạo bản ghi `payments` (`COD`, `UNPAID`), trừ tồn kho và xóa sản phẩm đã đặt khỏi giỏ.

### Thanh toán trực tuyến VNPay Sandbox
1. Khách hàng chọn `VNPAY` tại `/checkout` → gửi `POST /api/orders` (`payment_method: "VNPAY"`) tạo đơn `PENDING` + `payments` (`E_WALLET`, `UNPAID`).
2. Frontend gọi `POST /api/payment/vnpay/create` để nhận URL thanh toán đã ký `HMAC-SHA512` (giờ GMT+7, `vnp_Amount = VND * 100`) và chuyển hướng trình duyệt sang cổng VNPay.
3. Sau khi thanh toán hoặc hủy trên cổng VNPay, VNPay gọi về `GET /api/payment/vnpay-return`:
   - Kiểm tra chữ ký `vnp_SecureHash` (`timingSafeEqual`) và đối chiếu số tiền `vnp_Amount`.
   - **Thành công (`00`)**: Cập nhật `payments.payment_status = 'PAID'`, `paid_at = NOW()`, chuyển `orders.status = 'CONFIRMED'`.
   - **Thất bại / Hủy**: Cập nhật `payments.payment_status = 'FAILED'`, chuyển `orders.status = 'CANCELLED'` và **tự động hoàn lại tồn kho**.
   - Redirect người dùng về trang Frontend `/payment/vnpay-return`.
4. Hỗ trợ thêm endpoint `GET /api/payment/vnpay-ipn` trả chuẩn `{ RspCode, Message }` cho VNPay IPN.

---

## 8. Danh sách API Endpoints

### Xác thực (`/api/auth`)
- `POST /api/auth/register` — Đăng ký tài khoản
- `POST /api/auth/login` — Đăng nhập (rate-limited)
- `POST /api/auth/refresh` — Cấp lại Access Token từ HttpOnly Cookie
- `POST /api/auth/logout` — Đăng xuất & thu hồi Refresh Token
- `GET /api/auth/me` — Lấy thông tin tài khoản hiện tại *(Auth)*
- `PATCH /api/auth/me` — Cập nhật hồ sơ cá nhân *(Auth)*
- `POST /api/auth/change-password` — Đổi mật khẩu *(Auth)*
- `POST /api/auth/forgot-password` — Gửi OTP khôi phục mật khẩu *(rate-limited)*
- `POST /api/auth/verify-reset-otp` — Xác thực mã OTP *(rate-limited)*
- `POST /api/auth/reset-password` — Đặt lại mật khẩu mới *(rate-limited)*

### Công khai & Đánh giá (`/api`)
- `GET /api/health` — Kiểm tra trạng thái server
- `GET /api/products` — Danh sách sản phẩm có lọc, tìm kiếm, phân trang
- `GET /api/products/all` — Toàn bộ sản phẩm
- `GET /api/products/price-range` — Khoảng giá min/max
- `GET /api/products/:id` | `GET /api/products/detail/:id` — Chi tiết sản phẩm
- `GET /api/products/:id/related` — Sản phẩm liên quan
- `GET /api/products/:id/reviews` — Danh sách đánh giá sản phẩm
- `GET /api/products/:id/reviews/me` — Lấy đánh giá của bản thân *(Auth)*
- `PUT /api/products/:id/reviews/me` — Tạo/cập nhật đánh giá *(Auth + đã mua hàng `COMPLETED`)*
- `DELETE /api/products/:id/reviews/me` — Xóa đánh giá của bản thân *(Auth)*
- `GET /api/categories` — Danh sách danh mục công khai
- `GET /api/brands` — Danh sách thương hiệu công khai

### Giỏ hàng (`/api/cart`) *(Yêu cầu Auth)*
- `GET /api/cart` — Xem giỏ hàng
- `POST /api/cart/items` — Thêm sản phẩm vào giỏ
- `PATCH /api/cart/items/:itemId` — Cập nhật số lượng
- `DELETE /api/cart/items/:itemId` — Xóa một sản phẩm khỏi giỏ
- `DELETE /api/cart` — Xóa toàn bộ giỏ hàng

### Đơn hàng & Thanh toán (`/api/orders`, `/api/payment`)
- `POST /api/orders` — Đặt hàng *(Auth)*
- `GET /api/orders/my-orders` — Đơn hàng của tôi *(Auth)*
- `GET /api/orders` — Toàn bộ đơn hàng *(Auth + `order:read`)*
- `GET /api/orders/:id` — Chi tiết đơn hàng *(Auth; khách chỉ xem đơn của mình)*
- `PATCH /api/orders/:id/status` | `PATCH /api/orders/:id` — Cập nhật trạng thái *(Staff cần `order:update_status`; khách chỉ được hủy đơn `PENDING`)*
- `POST /api/payment/vnpay/create` — Tạo link thanh toán VNPay *(Auth)*
- `GET /api/payment/vnpay-return` — Callback nhận kết quả thanh toán từ VNPay
- `GET /api/payment/vnpay-ipn` — IPN Webhook từ VNPay

### Danh mục & Thương hiệu (`/api/categories`, `/api/brands`)
- `GET /api/categories`, `GET /api/categories/:id` — Xem danh mục
- `POST/PUT/PATCH/DELETE /api/categories...` — Quản lý danh mục *(Auth + `category:manage`)*
- `GET /api/brands`, `GET /api/brands/:id` — Xem thương hiệu
- `POST/PUT/PATCH/DELETE /api/brands...` — Quản lý thương hiệu *(Auth + `brand:manage`)*

### Quản trị (`/api/manager`) *(Yêu cầu Auth + Permission tương ứng)*
- `GET /api/manager/dashboard` — Thống kê (`dashboard:view`)
- `GET/POST/PATCH/DELETE /api/manager/products...` & `variants...` — Quản lý sản phẩm, biến thể, tồn kho (`product:*`)
- `POST /api/manager/uploads/images` — Upload ảnh Cloudinary (`product:create | product:update | brand:manage`)
- `GET/PATCH/DELETE /api/manager/reviews...` — Kiểm duyệt đánh giá (`review:manage`)
- `GET /api/manager/users`, `GET /api/manager/users/:id` — Xem người dùng (`user:read`)
- `PATCH /api/manager/users/:id`, `.../role`, `.../status` — Cập nhật thông tin, vai trò, trạng thái user (`user:manage`)
- `GET /api/manager/roles` — Danh sách vai trò cho bộ lọc & gán role (`user:manage`)

### Quản trị cấp cao (`/api/admin`) *(Yêu cầu `SUPER_ADMIN` + `role:manage` / `permission:manage`)*
- `GET /api/admin/permissions` — Danh sách toàn bộ quyền nhóm theo module
- `GET/POST/PATCH/DELETE /api/admin/roles...` — CRUD vai trò
- `PUT /api/admin/roles/:id/permissions` — Gán quyền cho vai trò
- `PATCH /api/admin/users/:id/role` — Đổi vai trò người dùng

---

## 9. Các trang & Route Frontend

- **Public**: `/`, `/introduce`, `/products`, `/products/:id`, `/payment/vnpay-return`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/403`
- **Khách hàng đã đăng nhập (`ProtectedRoute`)**: `/cart`, `/checkout`, `/account`, `/account/orders`, `/account/profile`, `/account/change-password`
- **Quản trị (`ProtectedRoute` theo quyền)**:
  - `/manager` (Dashboard)
  - `/manager/roles` (Quản lý vai trò & phân quyền — `SUPER_ADMIN`)
  - `/manager/users` (Quản lý người dùng & gán vai trò)
  - `/manager/orders` (Quản lý đơn hàng)
  - `/manager/products`, `/manager/products/new`, `/manager/products/:id`
  - `/manager/categories`, `/manager/brands`, `/manager/reviews`

---

## 10. Hướng dẫn chạy Local & Deploy Vercel

### Cài đặt & Chạy Local

1. **Cài đặt dependencies:**
   ```bash
   cd Backend && npm install
   cd ../Frontend && npm install
   ```

2. **Cấu hình biến môi trường (tạo file `.env` tương ứng ở `Backend/` và `Frontend/`):**
   - **Backend cần các biến:**
     - `PORT`, `NODE_ENV`, `CLIENT_URL`
     - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
     - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ACCESS_EXPIRES_IN`, `REFRESH_EXPIRES_DAYS`
     - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
     - `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`
     - `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_HOST`, `VNPAY_RETURN_URL`
   - **Frontend cần các biến:**
     - `VITE_API_URL` (Local: `http://localhost:3000/api`; Production Vercel: `/api`)
     - `VITE_PRIMEUI_LICENSE` (tùy chọn)

3. **Đồng bộ phân quyền (nếu khởi tạo DB mới):**
   ```bash
   cd Backend
   npm run seed:permissions
   ```

4. **Chạy development:**
   ```bash
   # Terminal 1 - Backend
   cd Backend && npm run dev

   # Terminal 2 - Frontend
   cd Frontend && npm run dev
   ```

### Lưu ý khi Deploy lên Vercel
- **Backend Vercel**: Khai báo đầy đủ biến môi trường, đặt `NODE_ENV=production`, `CLIENT_URL` trỏ về domain Frontend, `VNPAY_RETURN_URL` trỏ về `https://<backend-domain>/api/payment/vnpay-return`, và chọn **Function Region** trùng với region của **TiDB Cloud** (ví dụ `sin1` – Singapore) để tối ưu tốc độ truy vấn.
- **Frontend Vercel**: Đặt `VITE_API_URL=/api` để đi qua rewrite proxy trong `Frontend/vercel.json`, đảm bảo cookie `refreshToken` hoạt động ổn định theo cơ chế same-origin khi reload trang.
