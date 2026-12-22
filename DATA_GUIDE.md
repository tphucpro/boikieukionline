# Hướng dẫn dữ liệu

## Cấu trúc một quẻ (`src/data/fortunes.json`)
| Trường | Ý nghĩa |
|---|---|
| `id` | duy nhất; chữ không dấu, số, `-`, `_` |
| `code` | mã hiển thị (KK-01) |
| `title` | tiêu đề do ứng dụng đặt |
| `categories` | `hoc-tap`, `tinh-ban`, `tinh-cam`, `gia-dinh`, `cong-viec`, `cuoc-song`, `phat-trien` |
| `poem` | mảng câu thơ, mỗi phần tử một câu |
| `startLine`, `endLine` | số câu 1–3254, hoặc `null` nếu chưa xác định |
| `literaryContext`, `literaryMeaning` | diễn giải (không phải nguyên tác) |
| `reflection` | `{ mã chủ đề: lời chiêm nghiệm }`, đủ cho mọi chủ đề trong `categories` |
| `suggestion` | gợi ý hành động |
| `source` | nguồn văn bản |
| `verificationStatus` | `chua-xac-minh` · `doi-chieu-so` · `nguoi-dung-xac-minh` |

## Bộ quẻ gốc được tạo thế nào
- Chữ và số câu lấy từ bản chép số <https://github.com/duyet/truyenkieu> (có đánh số mỗi 5 câu). Chỉ lấy đoạn nằm giữa hai mốc số khớp nhau.
- So khớp chữ (bỏ qua dấu câu, hoa/thường) với bản chép ở `zznam/truyen-kieu-utils`, `vinhtran2611/KieuGPT`, `duyet/truyenkieu-word2vec`, `phungMai234/node-05`: mỗi đoạn được chọn khớp ít nhất 3 bản.
- Chỉnh duy nhất: bỏ khoảng trắng thừa trước dấu câu.
- **Giới hạn:** chưa đối chiếu bản in. Các bản chép số có thể chung một gốc (ví dụ cả bốn cùng ghi “thắng nhiên” ở câu 420, chỗ cần tra lại; câu này đã không được đưa vào). Một số dấu câu có thể khác bản in.
- Phần diễn giải và cách gán chủ đề là biên soạn của dự án, chưa được chuyên gia thẩm định. Chủ đề như “Học tập”, “Công việc” là liên hệ mở rộng, không phải nghĩa gốc.

## Cách xác minh nguồn (nên làm trước khi nộp hoặc công bố)
1. Mượn một ấn bản in uy tín, ví dụ *Truyện Thúy Kiều* do Bùi Kỷ – Trần Trọng Kim hiệu khảo.
2. Dò từng chữ, dấu và số câu (các ấn bản có thể khác nhau; ghi rõ bạn theo bản nào).
3. Nếu khớp, cập nhật `source` thành tên sách, nhà xuất bản, năm, trang.

## Thêm quẻ
- Trong ứng dụng: Thư viện → Quản lý dữ liệu → **Thêm quẻ**, hoặc **Nhập JSON** (mảng các quẻ, tối đa 1 MB). Đánh dấu xác nhận đã đối chiếu thì quẻ mới được gieo.
- Quẻ nhập mang `doi-chieu-so` sẽ bị hạ thành `chua-xac-minh`. Nhãn `nguoi-dung-xac-minh` trong tệp nhập được giữ nguyên, vậy chỉ nhập tệp từ người bạn tin.

## Sửa diễn giải
- Trong ứng dụng: nút **Sửa**. Câu thơ, số câu, nguồn của quẻ gốc bị khóa.
- Trong mã nguồn: sửa `scripts/content.py`, rồi `npm run data` và `npm run build`.

## Kiểm tra dữ liệu
`npm test` kiểm tra trường bắt buộc, ID/mã trùng, số câu khớp số dòng. Ứng dụng kiểm tra tương tự khi nhập và khi đọc dữ liệu đã lưu.
