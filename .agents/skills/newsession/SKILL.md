---
name: newsession
description: Đóng phiên khi task CHƯA xong — tóm tắt toàn bộ phiên vào handoff cho AI đọc, commit nhẹ, trả prompt 4-field để phiên sau làm tiếp. Dùng khi user gõ "/newsession", "chốt nhanh", "tạm nghỉ", "mở phiên mới", context phình to. KHÔNG dùng khi task đã xong hẳn — dùng /wrap.
---

# Kỹ năng /newsession — Bàn Giao Sang Phiên Mới

# Mục lục
1. Khi Nào Dùng
2. Quy Trình 3 Bước
3. Nội Dung Handoff
4. Next-Session Prompt (4-Field)
5. Kỷ Luật

---

## 1. Khi Nào Dùng

- Task **chưa xong**: hết ngày, tạm nghỉ, context phình to (>100k token) cần mở phiên mới.
- Task đã đạt tiêu chí nghiệm thu, verify đã pass → dùng `/wrap`.
- Không rõ task xong hay chưa → hỏi người dùng, không đoán.

---

## 2. Quy Trình 3 Bước

1. **Handoff:** tạo hoặc cập nhật `Docs/Handoffs/handoff-<slug>.txt` theo `Docs/Handoffs/handoff-template.txt` (mục 3). Giữ `# STATUS: 🟡 IN PROGRESS`.
   - KHÔNG tạo worklog fragment `Docs/Done/` — fragment chỉ viết khi việc hoàn tất (`/wrap`).
   - KHÔNG rà `Docs/SourceOfTruth/`, KG leaf, `Docs/QC/` — việc đó của `/wrap`.
2. **Commit nhẹ:**
   - Chỉ `git add` handoff và file thuộc phạm vi phiên này. Cấm `git add -A`.
   - Message dạng `wip(<scope>): <đang dở ở đâu>`. Trình bày message, xin xác nhận trước khi commit.
   - Lấy SHA ngắn (`git rev-parse --short HEAD`) điền vào handoff và prompt.
3. **Kết thúc:** xuất next-session prompt (mục 4) rồi DỪNG.

---

## 3. Nội Dung Handoff

Handoff là bản tóm tắt cho AI phiên sau đọc, không phải nhật ký. Phải đủ để phiên mới làm tiếp mà không cần đọc lại conversation:
- **Mục tiêu & tiêu chí xong** của task.
- **Đã xong:** từng bước, kèm SHA và trạng thái verify thật (`verified: <cách>` · `verify một phần: <phần nào>` · `CHƯA verify`).
- **Đang dở:** bước nào, dừng ở đâu, file/symbol đang sửa.
- **Bước tiếp theo:** hành động cụ thể đầu tiên.
- **Bẫy & quyết định đã chốt trong phiên:** giả định đã loại, cách đã thử mà hỏng, lựa chọn người dùng đã duyệt — để phiên sau không bàn lại.
- **File đã đụng.**

Đã có handoff cho task này → cập nhật đè lên trạng thái cũ (handoff là trạng thái hiện tại, không append nhật ký từng phiên).

---

## 4. Next-Session Prompt (4-Field)

```text
read:   Docs/Handoffs/handoff-<slug>.txt
state:  Đã xong bước 1 & 2 (commit abc1234), đang dở bước 3 [tên bước]
action: execute bước 3 (mô tả ngắn hành động tiếp theo)
gate:   bám sát quy chuẩn dự án, verify trước khi kết thúc
```

Session mới nhận prompt này BẮT BUỘC đọc file ở trường `read:` trước câu trả lời đầu tiên.

---

## 5. Kỷ Luật

- Không over-scope: chỉ bàn giao, không sa đà refactor, không sửa thêm code.
- Bug/nợ phát hiện mà chưa sửa: ghi vào mục "Bẫy" của handoff.
