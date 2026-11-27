// SessionStart / SubagentStart — Codex không đọc file .md trong .codex/rules/, hook này chèn chúng vào context.
const fs = require('fs');
const path = require('path');
const { ENGINE_DIR, parseContext, allow } = require('./hook-adapter');

const data = parseContext().rawPayload || {};
const rulesDir = path.join(__dirname, '..', 'rules');
let names = [];
try {
  names = fs.readdirSync(rulesDir).filter((name) => name.endsWith('.md')).sort();
} catch (err) {}
if (names.length === 0) {
  allow();
}

// KG leaf (kg-*.md) chỉ liệt kê đường dẫn để giữ cơ chế nạp theo nhu cầu.
const parts = names
  .filter((name) => !name.startsWith('kg-'))
  .map((name) => `<!-- ${ENGINE_DIR}/rules/${name} -->\n${fs.readFileSync(path.join(rulesDir, name), 'utf8').trim()}`);

const leaves = names.filter((name) => name.startsWith('kg-'));
if (leaves.length > 0) {
  parts.push([
    'KG leaf của dự án — đọc file tương ứng trước khi làm việc trong phân vùng đó:',
    ...leaves.map((name) => `- ${ENGINE_DIR}/rules/${name}`),
  ].join('\n'));
}

// Gọi thẳng stdout vì injectContext của adapter cắt bớt nội dung dài.
process.stdout.write(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: data.hook_event_name || 'SessionStart',
    additionalContext: parts.join('\n\n'),
  },
}));
