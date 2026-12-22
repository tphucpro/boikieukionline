# Báo cáo dự án Tin học 9 (cuối học kỳ I)

> Họ tên: ……………… Lớp: ……… Giáo viên: ………………

## 1. Tên dự án
**Kiều Ký – Gieo quẻ và chiêm nghiệm Truyện Kiều**

## 2. Lý do lựa chọn
Kết nối Tin học với Ngữ văn: dùng thuật toán để làm sống lại thú bói Kiều và khuyến khích đọc tác phẩm.

## 3. Vấn đề thực tế
Học sinh ít chủ động đọc Truyện Kiều; bói Kiều bằng sách giấy cần có sách và người giải thích bối cảnh.

## 4. Mục tiêu
Chọn được chủ đề, nhận một đoạn Kiều ngẫu nhiên kèm bối cảnh và lời chiêm nghiệm; không tuyên bố tiên đoán.

## 5. Input và Output
| Input | Output |
|---|---|
| Chủ đề (1 trong 7) | Mã quẻ, câu thơ, số câu |
| Câu hỏi (không bắt buộc, ≤ 200 ký tự) | Bối cảnh, giải nghĩa, thông điệp, gợi ý |
| Tập dữ liệu quẻ, lịch sử gieo | Nguồn, thời điểm gieo; hoặc thông báo lỗi |

## 6. Phân chia nhiệm vụ
| Con người | Máy tính |
|---|---|
| Sưu tầm, đối chiếu văn bản; viết diễn giải | Kiểm tra dữ liệu và đầu vào |
| Chọn chủ đề, đặt câu hỏi | Lọc quẻ, chọn ngẫu nhiên, tránh lặp |
| Đọc, suy ngẫm, tự quyết định hành động | Hiển thị, lưu và xóa lịch sử |

Câu hỏi của người dùng **không** được máy phân tích; quẻ chỉ phụ thuộc chủ đề, lịch sử ngay trước và số ngẫu nhiên.

## 7. Mô tả thuật toán
1. Nhận chủ đề và câu hỏi. 2. Nếu chủ đề sai hoặc câu hỏi quá dài thì báo lỗi. 3. Duyệt từng quẻ, giữ quẻ đúng chủ đề và đã xác minh. 4. Nếu không còn quẻ thì thông báo. 5. Nếu có hơn một quẻ thì bỏ quẻ vừa gieo. 6. Chọn ngẫu nhiên một quẻ. 7. Ghi nhớ và hiển thị. 8. Người dùng có thể lưu hoặc gieo tiếp.

## 8. Mã giả
```
NHẬP chủ_đề, câu_hỏi
NẾU chủ_đề không hợp lệ HOẶC độ_dài(câu_hỏi) > 200 THÌ báo lỗi; DỪNG
hợp_lệ ← danh sách rỗng
VỚI MỖI quẻ TRONG dữ_liệu
    NẾU chủ_đề ∈ quẻ.chủ_đề VÀ quẻ đã xác minh THÌ thêm quẻ vào hợp_lệ
NẾU hợp_lệ rỗng THÌ báo "chưa có quẻ"; DỪNG
NẾU số_lượng(hợp_lệ) > 1 THÌ bỏ quẻ_trước khỏi hợp_lệ
i ← số nguyên ngẫu nhiên từ 0 đến số_lượng(hợp_lệ) − 1
kết_quả ← hợp_lệ[i]; quẻ_trước ← kết_quả
XUẤT kết_quả
```

## 9. Sơ đồ khối
```mermaid
flowchart TD
    A([Bắt đầu]) --> B[/Nhập chủ đề, câu hỏi/]
    B --> C{Hợp lệ?}
    C -- Không --> E[/Báo lỗi/] --> B
    C -- Có --> D[i = 1, danh sách hợp lệ rỗng]
    D --> F{Còn quẻ để xét?}
    F -- Có --> G{Đúng chủ đề và đã xác minh?}
    G -- Có --> H[Thêm vào danh sách] --> I[i = i + 1]
    G -- Không --> I
    I --> F
    F -- Không --> J{Danh sách rỗng?}
    J -- Có --> K[/Thông báo chưa có quẻ/] --> Q
    J -- Không --> L{Nhiều hơn 1 quẻ?}
    L -- Có --> M[Bỏ quẻ vừa gieo] --> N[Chọn ngẫu nhiên]
    L -- Không --> N
    N --> O[/Hiển thị quẻ/]
    O --> Q{Gieo tiếp?}
    Q -- Có --> B
    Q -- Không --> R([Kết thúc])
```

## 10. Cấu trúc lập trình sử dụng
- **Tuần tự:** nhận dữ liệu → kiểm tra → lọc → chọn → hiển thị, đúng thứ tự trong hàm `drawFortune` (`src/algorithms/fortuneEngine.ts`).
- **Rẽ nhánh:** `if (!isTopicId(topicId))`, `if (pool.length === 0)`, `if (pool.length > 1)`.
- **Lặp:** `fortunes.filter(...)` duyệt từng quẻ (bản Scratch dùng khối “lặp lại”); người dùng gieo tiếp nhiều lần (khối “lặp lại cho đến khi”).

## 11. Ví dụ Input/Output
| Input | Output |
|---|---|
| Chủ đề Gia đình, không câu hỏi | Một trong 10 quẻ gia đình, ví dụ câu 1381–1382 “Một nhà sum họp trúc mai, / Càng sâu nghĩa bể càng dài tình sông.” |
| Chủ đề không tồn tại | “Chủ đề không tồn tại. Hãy chọn lại chủ đề.” |
| Câu hỏi 201 ký tự | “Câu hỏi dài quá 200 ký tự. Hãy viết gọn lại.” |

## 12. Bảng kiểm thử
| # | Trường hợp | Mong đợi | Kết quả |
|---|---|---|---|
| 1 | Chủ đề hợp lệ | Ra quẻ đúng chủ đề | Đạt |
| 2 | Chủ đề không tồn tại | Báo lỗi | Đạt |
| 3 | Danh sách rỗng | Thông báo, không sập | Đạt |
| 4 | Chỉ một quẻ, vừa gieo | Vẫn trả quẻ đó, không lặp vô hạn | Đạt |
| 5 | Nhiều quẻ | Không lặp quẻ liền trước | Đạt |
| 6 | Câu hỏi quá dài | Báo lỗi | Đạt |

## 13. Kết quả thực hiện
Ứng dụng web 12 trang, 37 quẻ, 29 kiểm thử tự động và 13 kịch bản trên trình duyệt đều đạt (xem `TEST_REPORT.md`). Có thêm dự án Scratch `scratch/KieuKy.sb3`.

**Về yêu cầu lập trình trực quan:** bản web viết bằng React/TypeScript nên **không** được xem là lập trình trực quan. Phần này dành cho bản Scratch; cần mở và chạy thử trong Scratch trước khi nộp.

## 14. Hạn chế
Văn bản chưa đối chiếu bản in; diễn giải chưa được thẩm định; số quẻ ít; câu hỏi không được phân tích; dữ liệu chỉ nằm trên một trình duyệt.

## 15. Hướng phát triển
Đối chiếu bản in và thêm quẻ; giáo viên Ngữ văn góp ý diễn giải; đọc thơ bằng giọng; đồng bộ nhiều thiết bị.
