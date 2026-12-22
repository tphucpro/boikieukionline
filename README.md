# Kiều Ký — Gieo quẻ và chiêm nghiệm Truyện Kiều

Ứng dụng web chạy hoàn toàn trên thiết bị: chọn chủ đề, đặt câu hỏi, gieo một quẻ gồm vài câu Kiều kèm bối cảnh, giải nghĩa, chiêm nghiệm và gợi ý. Không tiên đoán tương lai, không tài khoản, không gửi dữ liệu đi đâu.

**Dùng ngay:** mở tệp `dist/index.html` bằng Chrome, Edge hoặc Firefox (không cần cài gì).

## Công nghệ
React 19, TypeScript, Tailwind CSS 4, CSS animations; LocalStorage; dữ liệu JSON. Router theo hash tự viết (`src/utils/router.tsx`) thay cho React Router. Đóng gói bằng esbuild.

## Cấu trúc
```
src/algorithms/  fortuneEngine (thuật toán, không phụ thuộc React)
src/data/        fortunes.json, topics.ts
src/services/    kiểm tra dữ liệu, lịch sử, kho quẻ, cài đặt, lưu trữ
src/hooks/       trạng thái ứng dụng (Context)
src/components/  thành phần dùng chung, hình minh họa
src/pages/       các trang
src/tests/       kiểm thử
scripts/         build, test, dữ liệu
scratch/         bản Scratch (KieuKy.sb3)
dist/index.html  bản đã build
```

## Cài đặt và chạy
Cần Node.js 22 trở lên.
```bash
npm install
npm run build      # tạo dist/index.html
npm test           # kiểm thử lõi (node:test)
```
Tùy chọn, **chưa được chạy thử khi bàn giao** (môi trường phát triển không cài được gói):
```bash
npm run dev          # máy chủ phát triển Vite
npm run build:vite
npm run test:vitest  # cùng bộ test, chạy bằng Vitest
npm run typecheck
```

## Hướng dẫn sử dụng
1. Trang chủ → **Bắt đầu gieo quẻ** → chọn chủ đề.
2. Nhập câu hỏi (tối đa 200 ký tự) hoặc **Gieo không kèm câu hỏi**.
3. **Mở sách gieo quẻ**, đọc kết quả, bấm **Lưu kết quả** nếu muốn giữ (câu hỏi chỉ lưu khi bạn đánh dấu).
4. **Lịch sử**: tìm, lọc, xem, xóa. **Thư viện**: tra câu thơ, quản lý dữ liệu. **Cài đặt**: sáng/tối, chuyển động, âm thanh, xóa dữ liệu.

Tài liệu khác: `PROJECT_REPORT.md`, `DATA_GUIDE.md`, `TEST_REPORT.md`, `SCRATCH_GUIDE.md`.

## Mở rộng sau này
Toàn bộ truy cập lưu trữ đi qua `services/`; muốn thêm backend hay đồng bộ thì thay phần này, không phải sửa trang và thuật toán.
