---
name: sync-engines
description: Đồng bộ tri thức (Rules, Skills, Subagents) giữa 3 AI Engine (Antigravity, Claude Code, Codex) theo đúng cú pháp đặc thù của từng engine. Dùng khi thêm/sửa rules, skills, agents hoặc user gõ "/sync-engines", "đồng bộ engine", "sync ai".
---

# Kỹ Năng /sync-engines — Đồng Bộ Tri Thức 3 AI Engine

Hệ thống điều phối và chuyển đổi cú pháp tự động giữa 3 AI Engine trong dự án:
- **Antigravity IDE** (`.agents/`)
- **Claude Code** (`.claude/`)
- **Codex CLI** (`.codex/`)

Đảm bảo bất kỳ thay đổi nào về tri thức (Rules, Skills, Subagents) ở một engine đều được chuyển đổi và cập nhật chuẩn xác sang 2 engine còn lại mà không làm vỡ cú pháp riêng của từng bên.

---

## 1. Ma Trận Chuyển Đổi

| Loại tài nguyên | Nguồn $\rightarrow$ Đích | Quy tắc xử lý của `sync-engines.js` |
| :--- | :--- | :--- |
| **Rules (`rules/`)** | Cả 3 engine | **Giữ nguyên 100% thân file (Body).**<br>- **Claude**: YAML Frontmatter `description:` + `paths:` (list).<br>- **Antigravity**: `trigger: always_on`; rule `kg-*` có glob thì `trigger: model_decision` + `description`. Giữ dòng `globs:` (chuỗi 1 dòng trong ngoặc kép) để sync ngược. Không dùng `trigger: glob` vì CLI không tự kích hoạt.<br>- **Codex**: Lột bỏ 100% Frontmatter, hook `load-rules.js` nạp nội dung. Sync từ Codex thì giữ glob sẵn có của đích. |
| **Skills (`skills/`)** | Cả 3 engine | **Đồng bộ 1-1** cả thư mục giữa `.agents/skills/` và `.claude/skills/`. (Codex tự động đọc chung `.agents/skills/`). |
| **Subagents (`agents/`)** | Cả 3 engine | **Giữ nguyên prompt instructions.**<br>- **Claude $\leftrightarrow$ Antigravity**: Map model tier (`opus`/`sonnet` $\leftrightarrow$ `pro`/`flash`) và tên tool (`Read` $\leftrightarrow$ `read_file`...). Agent không có tool ghi được thêm `inheritMcp: false`.<br>- **Codex**: Chuyển thành `.toml` với `developer_instructions`; tier map sang `model_reasoning_effort` (`high`/`medium`). Không ghi `sandbox_mode` vì Codex bỏ qua.<br>- **Sync từ Codex**: TOML không mang tools nên giữ của agent đích; agent mới mặc định chỉ đọc. |
| **Hooks (`hooks/`)** | Tuỳ chọn (`--hooks`) | Copy nguyên văn 5 file logic (giống hệt nhau ở 3 engine). Mọi khác biệt engine nằm trong `hook-adapter.js`, file config JSON và script riêng của engine (`load-rules.js`, `flush-notices.js`). **Script sync không đụng các file này.** |
| **Orphan** | Mọi loại | File ở đích không còn ở nguồn: mặc định chỉ báo `[ORPHAN]`; thêm `--prune` mới xoá. |

**Chống ghi đè:** file đích có sửa đổi chưa commit mà không phải do script ghi ra sẽ bị báo `[CONFLICT]` và giữ nguyên (exit 1). Gộp thay đổi vào engine nguồn rồi chạy lại; chỉ dùng `--force` khi người dùng đồng ý bỏ bản ở đích.

---

## Cấu Hình Riêng Từng Engine

Trước khi tạo hoặc sửa rule, skill, subagent, hook **cho một engine**, đọc file của đúng engine đó:

| Engine | Tài liệu |
| :--- | :--- |
| Claude Code | [references/claude-code.md](references/claude-code.md) |
| Antigravity | [references/antigravity.md](references/antigravity.md) |
| Codex CLI | [references/codex.md](references/codex.md) |

Phần script **không** chuyển được, phải viết tay cho từng engine: file đăng ký hook, `hook-adapter.js`, script hook riêng. Hook `config-sync.js` nhắc khi cấu hình vừa đổi; `closeout-trigger.js` kiểm lệch lúc commit.

---

## 2. Quy Trình Thực Thi Cho Agent

Khi người dùng yêu cầu đồng bộ, hoặc khi bạn vừa tạo/sửa Rules/Skills/Agents:

### Bước 1: Xác định Engine Hiện Tại
- Nếu đang chạy dưới **Antigravity CLI**: Engine nguồn là `agents`.
- Nếu đang chạy dưới **Claude Code**: Engine nguồn là `claude`.
- Nếu đang chạy dưới **Codex CLI**: Engine nguồn là `codex`.

### Bước 2: Chạy Script Đồng Bộ
Chạy lệnh trong terminal (thay thế `--source` phù hợp):

```bash
# Đồng bộ bình thường (Rules, Skills, Subagents)
node .agents/skills/sync-engines/scripts/sync-engines.js --source agents

# Nếu có chỉnh sửa logic Hooks dùng chung:
node .agents/skills/sync-engines/scripts/sync-engines.js --source agents --hooks

# Kiểm tra trước (Dry-run):
node .agents/skills/sync-engines/scripts/sync-engines.js --source agents --dry-run

# Vừa xoá/đổi tên rule, skill, agent ở nguồn: xem trước rồi xoá bản cũ ở đích
node .agents/skills/sync-engines/scripts/sync-engines.js --source agents --prune --dry-run
node .agents/skills/sync-engines/scripts/sync-engines.js --source agents --prune

# Cổng kiểm tra (CI / trước commit): exit 1 nếu còn drift, kể cả hooks và orphan
node .agents/skills/sync-engines/scripts/sync-engines.js --source agents --check
```

*(Lưu ý: Nếu đang ở Claude Code, đường dẫn script có thể gọi qua `.claude/skills/sync-engines/scripts/sync-engines.js`)*.

### Bước 3: Báo Cáo
Tóm tắt ngắn gọn cho người dùng:
- Số file Rules/Skills/Agents đã đồng bộ.
