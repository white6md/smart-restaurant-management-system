# SmartBite - Hệ thống quản lý quán mì cay

SmartBite là hệ thống hỗ trợ quản lý quán mì cay, bao gồm gọi món bằng mã QR, quản lý bàn, thực đơn, đơn hàng và nhân viên.

## Các bước khởi chạy dự án

1. Cài dependencies:

```bash
npm install
npm run install:all
```

2. Tạo file môi trường:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

3. Khởi chạy MongoDB bằng Docker:

```bash
docker compose up mongo -d
```

4. Tạo dữ liệu mẫu:

```bash
npm run seed
```

5. Chạy backend và frontend:

```bash
npm run dev
```

Đường dẫn sử dụng:

- Frontend: http://localhost:3000
- Backend: http://localhost:5000

Nếu muốn chạy riêng từng phần:

```bash
npm run dev:backend
npm run dev:frontend
```

## Tài khoản mẫu

Mật khẩu chung cho tất cả tài khoản mẫu:

```text
password123
```

```text
Admin:   admin@smartbite.vn
Manager: manager@smartbite.vn
Staff:   staff@smartbite.vn
```
