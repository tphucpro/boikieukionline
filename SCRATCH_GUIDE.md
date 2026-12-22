# Bản Scratch của thuật toán

Tệp: `scratch/KieuKy.sb3`, sinh bởi `scratch/make_sb3.py` từ cùng 37 quẻ. Mở tại <https://scratch.mit.edu> → **Tệp → Tải lên từ máy tính**, rồi bấm lá cờ xanh.

**Tình trạng:** đã kiểm tra liên kết giữa các khối và mô phỏng logic bằng một trình mô phỏng nhỏ tự viết. **Chưa được mở trong Scratch thật.** Hãy chạy thử trước khi nộp.

## Biến và danh sách
- Biến: `chủ đề`, `i`, `quẻ trước`, `quẻ chọn`, `tiếp tục`.
- Danh sách: `mã chủ đề` (1–7), `chủ đề của quẻ`, `câu thơ`, `thông điệp`, `quẻ hợp lệ`.

## Các khối chính (dựng lại bằng tay được)
```
khi bấm lá cờ xanh
đặt [quẻ trước] thành 0
đặt [tiếp tục] thành ()
lặp lại cho đến khi <tiếp tục = khong>
    hỏi (Chọn chủ đề 1–7) và đợi
    đặt [chủ đề] thành (trả lời)
    nếu <[mã chủ đề] chứa (chủ đề)> thì
        hỏi (Câu hỏi của bạn?) và đợi
        nếu <độ dài của (trả lời) > 200> thì
            nói (Câu hỏi quá dài)
        nếu không
            xóa tất cả [quẻ hợp lệ]
            đặt [i] thành 1
            lặp lại (độ dài [câu thơ])
                nếu <(mục i của [chủ đề của quẻ]) chứa (chủ đề)> thì thêm (i) vào [quẻ hợp lệ]
                thay đổi [i] một lượng 1
            nếu <độ dài [quẻ hợp lệ] = 0> thì
                nói (Chủ đề này chưa có quẻ)
            nếu không
                nếu <độ dài [quẻ hợp lệ] > 1> và trong đó nếu <chứa (quẻ trước)> thì xóa (quẻ trước)
                đặt [quẻ chọn] thành mục (ngẫu nhiên 1 đến độ dài) của [quẻ hợp lệ]
                đặt [quẻ trước] thành (quẻ chọn)
                nói câu thơ, rồi nói thông điệp
    nếu không
        nói (Chủ đề không tồn tại)
    hỏi (Gieo tiếp?) và đợi
    đặt [tiếp tục] thành (trả lời)
```
Khối tuần tự: các khối xếp dọc. Điều kiện: “nếu… thì… nếu không”. Lặp: “lặp lại” và “lặp lại cho đến khi”.

Khác bản web: chỉ hiện câu thơ và phần giải nghĩa (không có lịch sử, nguồn); gõ `khong` không dấu để dừng.
