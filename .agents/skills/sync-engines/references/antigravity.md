# Cấu hình cho Antigravity (`.agents/`)

# Mục lục
1. Rules
2. Skills
3. Subagents
4. Hooks
5. Kiểm tra

Nhãn: **[test]** đã chạy thử trên agy 1.5.18 headless (2026-11-27), TUI và IDE chưa test · **[docs]** theo tài liệu chính thức https://antigravity.google/docs

---

## 1. Rules
`.agents/rules/<tên>.md` (chỉ file nằm trực tiếp trong thư mục). Bắt buộc có `trigger`, thiếu thì rule bị bỏ qua. **[test]**

```yaml
---
trigger: model_decision
description: "Mô tả — đọc khi đụng: src/**"
globs: "src/**"
---
```

- `always_on`: nạp mỗi phiên. `model_decision`: chỉ đưa đường dẫn và `description`, agent đọc khi cần. **[test]**
- `trigger: glob` không kích hoạt dù đã đọc và sửa file khớp: không dùng. **[test]**
- `globs` là một chuỗi trong ngoặc kép, không viết dạng list (lỗi parse). **[test]**
- Giới hạn 24.000 byte mỗi file. **[docs]**

## 2. Skills
`.agents/skills/<tên>/SKILL.md`, frontmatter `name` và `description`. Codex đọc chung thư mục này. **[test]**

## 3. Subagents
`.agents/agents/<tên>.md`

```yaml
---
name: ten-agent
description: Khi nào dùng
tools:
  - read_file
  - run_command
model: flash
inheritMcp: false
---
```

- Tên tool của Claude Code (`Read`, `Grep`...) làm subagent **không khởi động được**. **[test]**
- Cấp được: `read_file`, `write_file`, `edit_file`, `run_command`. `grep_search`, `find_by_name`, `list_dir` được khai nhưng CLI hiện tại bỏ qua. **[test]**
- `model` chỉ nhận tier `inherit`, `flash`, `pro`; giá trị sai làm file bị bỏ qua âm thầm. **[docs]**
- `inheritMcp: false` bỏ `call_mcp_tool`; nên đặt cho agent chỉ đọc. **[test]**

## 4. Hooks
Đăng ký trong `.agents/hooks.json`, mỗi hook một khoá tên:

```json
{
  "ten-hook": {
    "PreToolUse": [
      {
        "matcher": "write_file|edit_file|run_command",
        "hooks": [ { "type": "command", "command": "node hooks/ten.js" } ]
      }
    ],
    "PostInvocation": [ { "type": "command", "command": "node hooks/khac.js" } ]
  }
}
```

- File JSON không được có BOM (`doc-budget.js` không đọc được). **[test]**
- Thư mục chạy lệnh là thư mục chứa `hooks.json`; Windows dùng `cmd /c`. **[docs]**
- Tool và arg: `run_command` (`CommandLine`), `read_file` (`Path`), `write_file` (`Path`, `Content`), `edit_file` (`Path`, `Target`, `Replacement`). Tài liệu chính thức còn ghi `view_file`, `write_to_file`: giữ cả hai trong matcher. **[test]**
- Input stdin lồng: `toolCall.name`, `toolCall.args`, `cwd`, `workspacePaths`, `conversationId`. **[docs]**
- `PreToolUse` bắt buộc trả `decision`; trả `{}` bị coi là deny. `allow` không bỏ qua bước xin quyền. **[test]**
- `reason` đi kèm `allow` và output của `PostToolUse` **không tới agent**. Muốn nhắc: xếp hàng qua `injectContext` của adapter, `flush-notices.js` phát bằng `injectSteps` ở `PostInvocation`. **[test]**

## 5. Kiểm tra
`agy -p "<prompt>" --output-format json`; lỗi parse rule và số hook đã nạp nằm trong `~/.gemini/antigravity-cli/log/`. **[test]**
