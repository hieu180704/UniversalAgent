# [TÊN DỰ ÁN] — Agent Workspace Guidelines

[Mô tả ngắn gọn về dự án]. Dự án hỗ trợ song song 3 engine AI độc lập: **Antigravity IDE (Gemini)** (`.agents/`), **Claude Code** (`.claude/`), **Codex CLI** (`.codex/`) — mỗi engine giữ bản rule/hook/skill/agent riêng, không phụ thuộc lõi trung lập hay symlinks.

# Mục lục
1. Mục Tiêu Dự Án
2. Quy Tắc Cốt Lõi
3. Bản Đồ Ngữ Cảnh (Docs/)
4. Phân Vùng Tri Thức (Knowledge Graph)
5. Bản Đồ Hệ Thống AI (.claude/ · .agents/ · .codex/)

---

# 1. Mục Tiêu Dự Án

- **Tên:** [Tên dự án]
- **Mô tả:** [Mô tả chi tiết mục tiêu, kiến trúc và phạm vi của dự án].

Tài liệu gốc đầy đủ: `Docs/SourceOfTruth/overview.txt`.

---

# 2. Quy Tắc Cốt Lõi

Luật chung nằm ở các rule always-on của engine (`core-protocol.md`, `quality-standards.md`, `doc-policy.md`, `knowledge-graph.md`) — không chép lại ở đây. Mục này chỉ ghi quy tắc riêng của dự án.

- [Quy tắc riêng của dự án, nếu có]
- Tài liệu dự án viết bằng tiếng Anh? Thêm một dòng đứng riêng, đúng nguyên văn `LANGUAGE-GUARD: off` (không kèm dấu backtick) vào mục này để tắt hook `language-guard`.

---

# 3. Bản Đồ Ngữ Cảnh (Docs/)

| Thư mục | Vai trò | Quy tắc sửa đổi |
| :--- | :--- | :--- |
| `Docs/SourceOfTruth/` | Tri thức nền, kiến trúc hệ thống | Living (Cập nhật song hành cùng code) |
| `Docs/Decisions/` | Quyết định đã chốt kèm lý do (ADR) | Immutable (Bất biến sau khi chốt) |
| `Docs/QC/` | Tiêu chí nghiệm thu & checklist kiểm thử | Living (Định nghĩa bài test) |
| `Docs/Done/` | Worklog từng phiên | Frozen (Append-only) |
| `Docs/Handoffs/` | Bàn giao giữa các phiên làm việc | Frozen (Append-only) |
| `Docs/prompts/` | Mẫu prompt và kịch bản tái sử dụng | Living |

---

# 4. Phân Vùng Tri Thức (Knowledge Graph)

Bảng định tuyến của `knowledge-graph.md` (mục 2). Chỉ liệt kê phân vùng **đã thực sự tồn tại trên đĩa**; thêm dòng theo quy trình mục 5 của rule đó.

| Phân vùng | KG Leaf | Deep Doc | Nội dung |
| :--- | :--- | :--- | :--- |
| *(chưa có)* | *(chưa có)* | *(chưa có)* | *(chưa có phân vùng)* |

---

# 5. Bản Đồ Hệ Thống AI (.claude/ · .agents/ · .codex/)

Ba engine vận hành độc lập, mỗi engine giữ bản rule/skill/agent/hook riêng. Cả ba cùng đọc file `AGENTS.md` này làm entry point duy nhất.

| Thành phần | Claude Code | Antigravity (Gemini) | Codex CLI |
| :--- | :--- | :--- | :--- |
| Rules | `.claude/rules/` — frontmatter `paths:` để lazy-load | `.agents/rules/` — `trigger: always_on`; KG leaf dùng `trigger: model_decision` | `.codex/rules/` — Markdown thuần, nạp bằng hook `load-rules.js` |
| Skills | `.claude/skills/` | `.agents/skills/` | `.agents/skills/` (dùng chung với Antigravity) |
| Subagents | `.claude/agents/` | `.agents/agents/` (tên tool riêng: `read_file`, `run_command`...) | `.codex/agents/` (TOML, không giới hạn được sandbox theo agent) |
| Hooks | `.claude/hooks/`, khai trong `.claude/settings.json` | `.agents/hooks/`, khai trong `.agents/hooks.json` | `.codex/hooks/`, khai trong `.codex/hooks.json` |

### Rules
- Always-on: `core-protocol.md`, `quality-standards.md`, `doc-policy.md`, `knowledge-graph.md` (Node-0 Dispatcher).
- `framework-maintenance.md` (hạn mức tài liệu, đăng ký hook): Claude Code chỉ nạp khi đụng thư mục engine, `Docs/`, `AGENTS.md`; hai engine còn lại nạp luôn.
- Frontmatter viết đúng cú pháp của từng engine (xem bảng trên).
- Codex chỉ nạp rule và chạy hook khi dự án đã được trust và hook đã duyệt qua `/hooks`.

### Recipes (`.recipes/`)
- Mẫu cấu trúc đầu ra (phân tích, kế hoạch, decision memo, soạn văn bản, tổng hợp, QC), một bản dùng chung cho cả 3 engine.
- Khi đầu ra thuộc một trong các loại này: đọc `.recipes/00-recipe-index.md`, rồi mở đúng recipe.

### Skills
- `/init`: Khởi tạo và phỏng vấn dự án mới.
- `/newsession`: Task chưa xong — tóm tắt phiên vào handoff, commit nhẹ, trả prompt cho phiên sau.
- `/wrap`: Task đã xong — worklog, cập nhật docs/rules liên quan, archive handoff, retrospective.
- `/kg-add`: Thêm phân vùng tri thức, viết KG leaf đúng hợp đồng.
- `/sync-engines`: Đồng bộ tri thức giữa 3 AI Engine.

### Đồng Bộ Đa Engine (`/sync-engines`)
- Khi tạo hoặc sửa Rules, Skills, Subagents ở bất kỳ engine nào, chạy `/sync-engines` với `--source` là engine vừa sửa (`claude` | `agents` | `codex`) để tự động chuyển đổi cú pháp (Frontmatter, TOML, model tier) và cập nhật sang các engine còn lại.
- Ví dụ: `node .claude/skills/sync-engines/scripts/sync-engines.js --source claude` hoặc `node .agents/skills/sync-engines/scripts/sync-engines.js --source agents`.

Trước khi tạo hoặc sửa cấu hình cho một engine: đọc file của engine đó trong `references/` của skill `sync-engines`.

### Subagents
- 3 vai trò: `adversary` (phản biện phương án), `code-reviewer` (tìm bug, read-only), `research-expert` (điều tra sâu qua KG). Việc viết code, khám phá codebase dùng agent có sẵn của engine.

### Hooks
- `safety-guard.js`: Chặn đọc/ghi file nhạy cảm (`.env`, secrets).
- `closeout-trigger.js`: Nhắc cập nhật Living Docs trước khi commit Git và cảnh báo `/sync-engines`.
- `config-sync.js`: Nhắc việc cần làm cho các engine còn lại ngay khi cấu hình AI bị sửa.
- `doc-budget.js`: Kiểm soát ngân sách độ dài tài liệu và kiểm tra khai báo hook registry.
- `language-guard.js`: Đảm bảo văn xuôi trong tài liệu viết bằng tiếng Việt có dấu (≥90%). Dự án tắt được bằng dòng `LANGUAGE-GUARD: off` ở mục 2.
