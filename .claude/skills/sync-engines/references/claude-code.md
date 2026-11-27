# Cấu hình cho Claude Code (`.claude/`)

# Mục lục
1. Rules
2. Skills
3. Subagents
4. Hooks
5. Kiểm tra

Nhãn: **[test]** đã chạy thử (2026-11-27) · **[docs]** theo tài liệu chính thức https://code.claude.com/docs

---

## 1. Rules
`.claude/rules/<tên>.md`

```yaml
---
description: Một dòng mô tả
paths:
  - "src/**"
---
```

- Không có `paths:` thì nạp mỗi phiên. Có `paths:` thì chỉ nạp khi đụng file khớp. **[test]**

## 2. Skills
`.claude/skills/<tên>/SKILL.md`, frontmatter `name` và `description`. Script đặt trong `scripts/`, tài liệu phụ trong `references/`. **[docs]**

## 3. Subagents
`.claude/agents/<tên>.md`

```yaml
---
name: ten-agent
description: Khi nào dùng
model: sonnet
tools:
  - Read
  - Grep
  - Glob
---
```

- Tên tool: `Read`, `Grep`, `Glob`, `Bash`, `PowerShell`, `Edit`, `Write`, `WebSearch`, `WebFetch`. **[docs]**
- `model`: `opus`, `sonnet`, `haiku` hoặc `inherit`. **[docs]**

## 4. Hooks
Đăng ký trong `.claude/settings.json`:

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash|PowerShell",
        "hooks": [
          { "type": "command", "command": "node \"${CLAUDE_PROJECT_DIR}/.claude/hooks/ten.js\"" }
        ]
      }
    ]
  }
}
```

- Luôn dùng `${CLAUDE_PROJECT_DIR}`: path tương đối hỏng khi thư mục làm việc đổi. **[test]**
- `PowerShell` là tool riêng, matcher `Bash` không bắt được. **[test]**
- Input stdin: `tool_name`, `tool_input` (`file_path`, `command`), `cwd`. **[test]**
- Chặn: ghi lý do ra stderr rồi exit 2. Chèn nhắc nhở: stdout JSON `hookSpecificOutput.additionalContext`, dùng được ở `PreToolUse` và `PostToolUse`. **[test]**

## 5. Kiểm tra
Chạy thử không cần mở phiên mới: `claude -p --include-hook-events --output-format stream-json --verbose` với prompt đưa qua stdin. `/hooks` và `/agents` liệt kê cấu hình đang nạp. **[docs]**
