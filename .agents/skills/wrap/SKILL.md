---
name: wrap
description: Đóng phiên khi task ĐÃ xong — viết worklog, cập nhật docs/rules liên quan (SourceOfTruth, KG leaf, QC, Decisions, AGENTS.md), flip STATUS DONE + archive handoff, commit narrow, retrospective. Dùng khi user gõ "/wrap", "đóng task", "task xong rồi chốt". KHÔNG dùng khi task còn dở — dùng /newsession.
---

# Kỹ năng /wrap — Đóng Task Đã Xong

# Mục lục
1. Khi Nào Dùng
2. Quy Trình 5 Bước
3. Bảng Rà Docs/Rules
4. Retrospective
5. Kỷ Luật

---

## 1. Khi Nào Dùng

- Task/milestone **xong hẳn**: tiêu chí nghiệm thu đạt, verify đã pass.
- Task còn dở → dùng `/newsession`.
- Không rõ task xong hay chưa → hỏi người dùng, không đoán. Verify chưa pass mà người dùng vẫn muốn đóng → ghi rõ trạng thái verify thật vào worklog.

---

## 2. Quy Trình 5 Bước

1. **Worklog:** tạo `Docs/Done/YYYY-MM-DD-task-slug.txt` theo `Docs/Done/fragment-template.txt`. Dòng tiêu đề BẮT BUỘC mang trạng thái verify thật: `verified: <cách verify>` · `verify một phần: <phần nào>` · `CHƯA verify`.
2. **Rà và cập nhật docs/rules** theo bảng mục 3. Chưa có file phù hợp mà tri thức đáng giữ lâu dài → tạo mới đúng thư mục (`Docs/SourceOfTruth/`, KG leaf qua `/kg-add`, memo `Docs/Decisions/` theo `decision-template.txt`). Có sửa rule/skill/agent → chạy `/sync-engines`.
3. **Handoff:** có handoff của task → đổi dòng trạng thái thành `# STATUS: 🟢 DONE`, rồi `git mv Docs/Handoffs/handoff-<slug>.txt Docs/Handoffs/Archive/` (tạo `Archive/` nếu chưa có). `Docs/Handoffs/` chỉ giữ việc đang dở.
4. **Commit narrow:**
   - Chỉ `git add` file thuộc phạm vi task. Cấm `git add -A`.
   - Trình bày commit message, xin xác nhận trước khi commit. Lấy SHA ngắn (`git rev-parse --short HEAD`) điền vào worklog.
5. **Kết thúc:** retrospective (mục 4), báo cáo DONE rồi DỪNG. Chỉ sinh next-session prompt khi người dùng yêu cầu (format ở skill `/newsession`).

---

## 3. Bảng Rà Docs/Rules

| Thay đổi trong task | Cập nhật |
| :--- | :--- |
| Kiến trúc, luồng, hành vi hệ thống | `Docs/SourceOfTruth/<Domain>/` |
| Thêm/đổi/xoá file, symbol, entry point | KG leaf `rules/kg-<domain>.md` của engine đang chạy; phân vùng mới → `/kg-add` + bảng "Phân Vùng Tri Thức" trong `AGENTS.md` |
| Quyết định có trade-off, phương án bị loại | Memo mới ở `Docs/Decisions/` (memo cũ bất biến — quyết định đổi thì viết memo mới trỏ về memo cũ) |
| Tiêu chí nghiệm thu, cách test | `Docs/QC/` |
| Quy tắc riêng dự án, skill/hook/agent mới | `AGENTS.md` (mục 2 hoặc 5), `README.md` nếu là tính năng người dùng thấy |
| Rule/skill/agent của engine | Sửa ở engine nguồn → `/sync-engines --source <engine>` |

Không có gì cần cập nhật ở một dòng → bỏ qua, ghi "không đổi" trong báo cáo cuối. Lỗi docs phát hiện ngoài phạm vi task → đề xuất cách sửa, không tự sửa.

---

## 4. Retrospective

Đánh giá 2-4 dòng:
1. **Hiệu quả:** chỗ nào trôi chảy; chỗ nào nghẽn, tốn token thừa, phải làm lại hoặc hiểu nhầm ý.
2. **Đề xuất cải tiến** `rules/` hay `skills/` của engine để lần sau nhanh hơn — chỉ đề xuất, KHÔNG tự sửa. Không có gì thì ghi *"Task hoàn thành sạch sẽ, không có đề xuất cải tiến thêm"*.

---

## 5. Kỷ Luật

- Không over-scope: `/wrap` chỉ đóng task và đồng bộ tài liệu, không sửa thêm code.
- Bug/nợ phát hiện mà chưa sửa: ghi vào memo `Docs/Decisions/` hoặc handoff mới, không chôn trong worklog.
