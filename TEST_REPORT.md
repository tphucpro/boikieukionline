# Báo cáo kiểm thử (22/12/2026)

## Đã thực hiện
| Loại | Cách chạy | Kết quả thực tế |
|---|---|---|
| Kiểm thử lõi | `npm test` (node:test với bản thay thế tối giản cho API Vitest) | 29/29 đạt |
| Kiểu TypeScript, phần lõi | `tsc` strict (engine, services, utils) | Không lỗi |
| Kiểu TypeScript, giao diện | `tsc` với khai báo React **tự viết tạm**, `noImplicitAny` tắt | Không lỗi; không tương đương kiểm tra với `@types/react` |
| Build | `npm run build` | Tạo `dist/index.html` khoảng 290 KB |
| Trình duyệt | Playwright + Chromium, mở bản build qua `file://` | 13/13 đạt, không có lỗi console |
| Dự án Scratch | kiểm tra liên kết khối + mô phỏng logic tự viết | Đạt 4 tình huống; chưa chạy trong Scratch |
| Sơ đồ Mermaid | `mmdc` | Dựng được |

## 29 kiểm thử lõi
Đầu vào (chủ đề sai, câu hỏi quá dài/đúng giới hạn); lọc theo chủ đề và trạng thái; rỗng; một quẻ; tránh lặp; giới hạn chỉ số; phân bố đều; giữ nguyên câu thơ và nguồn; mọi chủ đề đều gieo được; hợp lệ dữ liệu gốc; thiếu trường; ID trùng; JSON hỏng; khóa câu thơ gốc; thêm/xóa/khôi phục; lưu/đọc/xóa lịch sử; dữ liệu lưu hỏng; không có storage hoặc đầy; cài đặt; so khớp đường dẫn; tìm kiếm và phân trang.

## 13 kịch bản trình duyệt
Điều hướng 13 đường dẫn; luồng gieo quẻ; kết quả không đổi khi vẽ lại/tải lại; không lặp khi gieo lại; lịch sử; dữ liệu hỏng; thư viện; quản lý dữ liệu; cài đặt; chỉ dùng bàn phím; chặn lưu trữ; màn hình 320/390px; câu hỏi gắn đúng quẻ.
Kịch bản Playwright dùng khi phát triển: `e2e/e2e.py` (cần Python và Playwright).

## Lỗi đã sửa
1. Sửa câu hỏi sau khi gieo làm quẻ cũ hiện và lưu kèm câu hỏi mới (phát hiện khi rà mã; đã thêm kịch bản).
2. Script build không tìm thấy gói cài toàn cục (cần đặt `NODE_PATH` khi chưa `npm install`).
3. Lỗi kiểu ở bộ hẹn giờ và khai báo `ReactNode`.

## Chưa kiểm chứng
- `npm install`, Vite, Vitest, `npm run typecheck` với kiểu chính thức (không cài được gói).
- **React Testing Library chưa được dùng**; giao diện được kiểm bằng Playwright.
- Firefox, Safari, điện thoại thật; trình đọc màn hình; độ tương phản chưa đo bằng công cụ.
- Âm thanh (chỉ bật được tùy chọn, chưa nghe thử).
- Văn bản thơ chưa đối chiếu bản in; diễn giải chưa được thẩm định.
- Scratch chưa mở trong Scratch thật.
- Nhập JSON chỉ báo trùng ID, chưa báo trùng mã hiển thị giữa tệp nhập và kho.
