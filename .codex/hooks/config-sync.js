// Universal Config Sync Reminder — PostToolUse
// Hỗ trợ đồng thời: Codex, Claude Code & Antigravity IDE (Gemini)
//
// Khi cấu hình AI bị sửa, nhắc đúng việc cần làm cho các engine còn lại. Chỉ nhắc, không tự sync.

const path = require('path');
const { ENGINE_DIR, parseContext, normalizePath, injectContext, postToolOk } = require('./hook-adapter');

const SOURCES = { '.claude': 'claude', '.agents': 'agents', '.codex': 'codex' };
const REGISTRIES = new Set(['.claude/settings.json', '.agents/hooks.json', '.codex/hooks.json']);
const SHARED_HOOKS = new Set([
  'closeout-trigger.js', 'config-sync.js', 'doc-budget.js', 'language-guard.js', 'safety-guard.js',
]);
// Codex không có thư mục skills riêng, đọc chung .agents/skills/.
const SKILL_DIR = `${ENGINE_DIR === '.codex' ? '.agents' : ENGINE_DIR}/skills/sync-engines`;
const REFERENCE_FILES = { '.claude': 'claude-code.md', '.agents': 'antigravity.md', '.codex': 'codex.md' };

function classify(rel) {
  if (REGISTRIES.has(rel)) return { dir: rel.split('/')[0], kind: 'hook-manual' };
  if (rel.startsWith('.recipes/')) return { dir: null, kind: 'recipe' };

  const match = /^(\.claude|\.agents|\.codex)\/(rules|agents|skills|hooks)\/(.+)$/.exec(rel);
  if (!match) return null;
  const [, dir, folder, rest] = match;
  if (folder === 'hooks') return { dir, kind: SHARED_HOOKS.has(rest) ? 'hook-shared' : 'hook-manual' };
  return { dir, kind: folder };
}

function otherReferences(dir) {
  return Object.keys(REFERENCE_FILES)
    .filter((other) => other !== dir)
    .map((other) => `${SKILL_DIR}/references/${REFERENCE_FILES[other]}`)
    .join(' và ');
}

function advice(dir, kind) {
  if (kind === 'recipe') {
    return '.recipes/ dùng chung cho 3 engine, không cần sync. Thêm hoặc đổi tên recipe thì cập nhật .recipes/00-recipe-index.md.';
  }
  const sync = `node ${SKILL_DIR}/scripts/sync-engines.js --source ${SOURCES[dir]}`;
  if (kind === 'rules') {
    return `Rule trong ${dir}/ vừa đổi. Khi sửa xong, chạy: ${sync}. Script tự đổi frontmatter theo engine; không chép tay.`;
  }
  if (kind === 'agents') {
    return `Subagent trong ${dir}/ vừa đổi. Khi sửa xong, chạy: ${sync}. Đọc các dòng [WARN]: tool không có tương đương sẽ bị bỏ.`;
  }
  if (kind === 'skills') {
    return `Skill trong ${dir}/ vừa đổi. Khi sửa xong, chạy: ${sync}. Skill được copy nguyên văn, nên nội dung không được phụ thuộc tên tool hay cú pháp của riêng một engine.`;
  }
  if (kind === 'hook-shared') {
    return `Logic hook dùng chung trong ${dir}/ vừa đổi. Khi sửa xong, chạy: ${sync} --hooks. Hook mới còn phải khai tay trong file đăng ký của từng engine theo ${otherReferences(dir)}.`;
  }
  return `Cấu hình hook riêng của ${dir}/ vừa đổi (adapter, file đăng ký hoặc script riêng). Sync KHÔNG chuyển phần này: nếu thay đổi cần có ở engine khác, đọc ${otherReferences(dir)} rồi viết đúng cú pháp của engine đó và chạy thử.`;
}

const context = parseContext();
const found = new Map();

for (const filePath of context.filePaths) {
  const rel = normalizePath(path.relative(context.root, path.resolve(context.cwd, filePath)));
  const item = classify(rel);
  if (item) found.set(`${item.dir}:${item.kind}`, item);
}

if (found.size === 0) {
  postToolOk();
}

injectContext(
  ['[AI SYNC]', ...[...found.values()].map((item) => `- ${advice(item.dir, item.kind)}`)].join('\n'),
  'PostToolUse'
);
