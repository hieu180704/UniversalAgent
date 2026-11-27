# Cấu hình cho Codex CLI (`.codex/`)

# Mục lục
1. Rules
2. Skills
3. Subagents
4. Hooks
5. Kiểm tra

Nhãn: **[test]** đã chạy thử trên Codex CLI 0.168.0, Windows (2026-11-27) · **[docs]** theo tài liệu chính thức https://learn.chatgpt.com/docs

---

## 1. Rules
- Codex chỉ tự đọc `AGENTS.md` (giới hạn mặc định 32 KiB **[docs]**). **[test]**
- File `.md` trong `.codex/rules/` **không** tự vào context; hook `load-rules.js` chèn chúng ở `SessionStart` và `SubagentStart`. File `kg-*.md` chỉ được liệt kê đường dẫn. **[test]**
- Không viết frontmatter. File đuôi `.rules` trong cùng thư mục là chính sách lệnh (`prefix_rule`), khác loại. **[docs]**

## 2. Skills
Đặt ở `.agents/skills/<tên>/SKILL.md` (frontmatter `name`, `description`), gọi bằng `$tên`. Không tạo `.codex/skills/`. **[test]**

## 3. Subagents
`.codex/agents/<tên>.toml`

```toml
name = "ten-agent"
description = "Khi nào dùng"
model_reasoning_effort = "medium"
developer_instructions = '''
Nội dung hướng dẫn.
'''
```

- `sandbox_mode` trong file agent bị bỏ qua: agent thừa hưởng sandbox của phiên cha, nên ràng buộc chỉ đọc phải ghi trong instructions. **[test]**
- Không có trường `tools`. **[docs]**
- Khi spawn, `agent_type` là tên agent; `task_name` chỉ nhận chữ thường, số và gạch dưới. **[test]**

## 4. Hooks
Đăng ký trong `.codex/hooks.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash|apply_patch",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$(git rev-parse --show-toplevel)/.codex/hooks/ten.js\"",
            "commandWindows": "node \"$(git rev-parse --show-toplevel)/.codex/hooks/ten.js\"; exit $LASTEXITCODE"
          }
        ]
      }
    ]
  }
}
```

- Windows chạy lệnh bằng **PowerShell**: cú pháp `cmd` bị lỗi và tool vẫn chạy. Phải có `; exit $LASTEXITCODE` để giữ exit 2. **[test]**
- Lệnh shell có `tool_name` là `Bash`; sửa file là `apply_patch`, đường dẫn nằm trong `tool_input.command`. **[test]**
- Chặn: exit 2 hoặc `permissionDecision: "deny"`. Chèn nhắc nhở: `hookSpecificOutput.additionalContext`. **[test]**
- `permissionDecision: "ask"` không được hỗ trợ. **[docs]**
- Hook chỉ chạy khi dự án được trust và hook đã duyệt bằng `/hooks`; đổi `hooks.json` phải duyệt lại. **[docs]**

## 5. Kiểm tra
- Xem context đã nạp mà không gọi model: `codex debug prompt-input "hi"`. **[test]**
- Chạy thử: `codex exec --json`, trên dự án tạm. **[test]**
- Sandbox `workspace-write` không cho ghi vào `.codex/` (`codex exec` báo `rejected by user approval settings`). Sửa cấu hình Codex cần người dùng duyệt trong phiên tương tác; bị chặn thì dừng và báo, không lách. **[test]**
