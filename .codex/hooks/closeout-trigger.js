// Universal Closeout Trigger — nhắc Living Docs khi commit (chèn vào context, không hỏi người dùng)
// Hỗ trợ đồng thời: Codex, Claude Code & Antigravity IDE (Gemini)

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { ENGINE_DIR, parseContext, injectContext, allow } = require('./hook-adapter');

function gitFiles(args, cwd) {
  try {
    return execFileSync('git', args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
  } catch (err) {
    return null;
  }
}

const SOURCES = { '.claude': 'claude', '.agents': 'agents', '.codex': 'codex' };
// Phần sync-engines không chuyển được: file đăng ký hook, adapter, script riêng của engine.
const MANUAL_HOOK_RE = /^(?:\.claude\/settings\.json|\.(?:agents|codex)\/hooks\.json|\.(?:claude|agents|codex)\/hooks\/(?:hook-adapter|load-rules|flush-notices)\.js)$/;

// Trả về danh sách điểm lệch theo sync --check; rỗng nếu đã đồng bộ hoặc không kiểm được.
function findDrift(root, source) {
  const skillDir = ENGINE_DIR === '.codex' ? '.agents' : ENGINE_DIR;
  const script = path.join(root, skillDir, 'skills/sync-engines/scripts/sync-engines.js');
  if (!fs.existsSync(script)) return [];
  try {
    execFileSync(process.execPath, [script, '--source', source, '--check'], {
      cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000,
    });
    return [];
  } catch (err) {
    if (err.status !== 1) return [];
    return String(err.stdout).split(/\r?\n/).filter((line) => /^\[(?:DRY-RUN|ORPHAN|CONFLICT)\]/.test(line));
  }
}

const context = parseContext();
const command = context.commands.length > 0 ? context.commands[0] : '';

if (!/\bgit\s+commit\b/.test(command)) {
  allow();
}

const cwd = context.cwd || process.cwd();
let changed = gitFiles(['diff', '--cached', '--name-only'], cwd);

if (changed === null) {
  allow();
}

// `git commit -a` / `--all` bỏ qua staging area — phải xét luôn cả unstaged.
if (/\s-[a-zA-Z]*a|\s--all\b/.test(command)) {
  const unstaged = gitFiles(['diff', '--name-only'], cwd);
  if (unstaged) changed.push(...unstaged);
}

const reasons = [];

if (!changed.some((file) => file.startsWith('Docs/'))) {
  reasons.push(
    [
      '[LIVING DOCS] Commit này không đụng tới Docs/. Trước khi chốt, rà lại:',
      '  1. Đã cập nhật tài liệu sống tại Docs/SourceOfTruth/ chưa?',
      '  2. Đã tạo worklog fragment Docs/Done/YYYY-MM-DD-task-name.txt chưa?',
      '  3. Quyết định quan trọng đã ghi vào Docs/Decisions/ chưa?',
    ].join('\n')
  );
}

const engineOf = (file) => file.split('/')[0];
const aiFiles = changed.filter((file) => SOURCES[engineOf(file)]);
if (aiFiles.length > 0) {
  const touched = [...new Set(aiFiles.map(engineOf))];
  const drift = findDrift(context.root, SOURCES[touched[0]]);
  if (drift.length > 0) {
    reasons.push(
      [
        `[AI SYNC] 3 engine đang lệch nhau (kiểm với nguồn ${SOURCES[touched[0]]}):`,
        ...drift.slice(0, 5).map((line) => `  ${line}`),
        `Engine có thay đổi trong commit: ${touched.join(', ')}. Chạy /sync-engines với --source là engine vừa sửa trước khi commit.`,
      ].join('\n')
    );
  }

  const manual = aiFiles.filter((file) => MANUAL_HOOK_RE.test(file));
  const untouched = Object.keys(SOURCES).filter((dir) => !manual.some((file) => engineOf(file) === dir));
  if (manual.length > 0 && untouched.length > 0) {
    reasons.push(
      [
        '[AI SYNC] Commit có cấu hình hook mà sync không chuyển được:',
        ...manual.slice(0, 5).map((file) => `  - ${file}`),
        `Kiểm tra ${untouched.join(', ')} có cần thay đổi tương ứng không (xem references/ của skill sync-engines).`,
      ].join('\n')
    );
  }
}

if (reasons.length === 0) {
  allow();
}

injectContext(reasons.join('\n\n'));
