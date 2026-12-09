// task-brief / check-diff / review-package 的回归测试。
// 在临时目录里建 git 仓库，按场景提交改动，断言退出码与输出。
// 用法：node skills/subagent-driven-development/scripts/test/scripts.test.mjs

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const S = (name) => join(HERE, '..', name);
const TMP = mkdtempSync(join(tmpdir(), 'sdd-scripts-'));
const REPO = join(TMP, 'repo');
const CHANGE = join(REPO, '.agents/changes/demo');

const BOUNDARY = `change: demo
status: READY
batch: B1

basis:
  commit: 0000000
  worktree_clean: true

scope:
  allowed:
    - src/order/**
    - tests/order/**
    - api/order.proto
  restricted:
    - src/inventory/**
  forbidden:
    - deploy/**

tests:
  required:
    - tests/order/cancel_test.go
  protected:
    - tests/order/create_test.go

generated:
  - path: api/generated/order.pb.go
    command: make proto
    source: api/order.proto

tasks:
  - id: T1
    title: 添加 Cancelled 状态
    batch: B1
    depends_on: []
    allowed:
      - src/order/state.go
    validation: [go test ./tests/order/...]
    traces: [R1]
  - id: T2
    title: 接入服务层
    batch: B1
    depends_on: [T1]
    allowed:
      - src/order/service.go
      - tests/order/cancel_test.go
    validation: [go test ./tests/order/...]
    traces: [R1, AC1]
  - id: T3
    title: 下一批的任务
    batch: B2
    depends_on: [T2]
    allowed:
      - src/order/extra.go
    validation: []
    traces: []

blockers: []
`;

const PLAN = `# 实施计划：订单取消

## 全局约束

- 错误信息使用英文小写

## 技术栈与验证基线

- Go 1.22；\`go test ./...\`

## 任务

### T1 — 添加 Cancelled 状态

**批次** B1

#### 文件与符号

| 动作 | 路径 | 符号 | 允许项 |
| --- | --- | --- | --- |
| 修改 | \`src/order/state.go\` | \`Status\` | \`src/order/state.go\` |

#### Produces

- \`StatusCancelled\`

\`\`\`markdown
## 状态
这是代码块里的示例，不是真的小节
\`\`\`

### T2 — 接入服务层

#### 文件与符号

| 动作 | 路径 | 符号 | 允许项 |
| --- | --- | --- | --- |
| 修改 | \`src/order/service.go\` | \`Cancel\` | \`src/order/service.go\` |

### T3 — 下一批的任务

#### 文件与符号

| 动作 | 路径 | 符号 | 允许项 |
| --- | --- | --- | --- |
| 新增 | \`src/order/extra.go\` | x | \`src/order/extra.go\` |

## 保持不变的行为

- PB1 订单创建流程不变

## 停止条件

- S1 架构冲突：停止，退回 architecture-design

## 状态

READY
`;

function sh(cmd, args, cwd = REPO) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8' });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || '') };
}
const git = (...a) => {
  const r = sh('git', a);
  if (r.code !== 0) throw new Error(`git ${a.join(' ')}: ${r.out}`);
  return r.out.trim();
};
const write = (p, s = 'x\n') => {
  mkdirSync(dirname(join(REPO, p)), { recursive: true });
  writeFileSync(join(REPO, p), s);
};
const commit = (msg, ...paths) => {
  git('add', ...paths);
  git('commit', '-q', '-m', msg);
  return git('rev-parse', '--short', 'HEAD');
};

function freshRepo() {
  rmSync(REPO, { recursive: true, force: true });
  mkdirSync(CHANGE, { recursive: true });
  git('init', '-q', '-b', 'work');
  git('config', 'user.email', 't@t');
  git('config', 'user.name', 't');
  git('config', 'commit.gpgsign', 'false');
  for (const p of ['src/order/state.go', 'src/order/service.go', 'src/inventory/stock.go',
    'tests/order/create_test.go', 'deploy/prod.yaml', 'api/order.proto', 'api/generated/order.pb.go']) write(p);
  commit('init', '.');
  writeFileSync(join(CHANGE, 'boundary.yaml'), BOUNDARY);
  writeFileSync(join(CHANGE, 'plan.md'), PLAN);
  return git('rev-parse', '--short', 'HEAD');
}

const node = (script, ...args) => sh('node', [S(script), CHANGE, ...args]);

let pass = 0;
let total = 0;
function expect(name, r, code, ...needles) {
  total++;
  const miss = needles.filter((n) => (n instanceof RegExp ? !n.test(r.out) : !r.out.includes(n)));
  if (r.code === code && !miss.length) pass++;
  else console.log(`FAIL ${name}（exit=${r.code}，期望 ${code}；缺少：${miss.join(' | ')}）\n${r.out.replace(/^/gm, '     ')}`);
}

// ------------------------------------------------------------ check-diff

let base = freshRepo();
write('src/order/state.go', 'y\n');
commit('feat: t1', 'src/order/state.go');
expect('任务内改动通过', node('check-diff.mjs', 'T1', base), 0, '通过', '提交 1');

base = freshRepo();
expect('没有新提交', node('check-diff.mjs', 'T1', base), 1, '没有新提交');

base = freshRepo();
write('src/order/service.go', 'y\n');
commit('feat: wrong', 'src/order/service.go');
expect('改了其他任务的文件', node('check-diff.mjs', 'T1', base), 1, 'src/order/service.go', '不在T1 的 allowed之内');
expect('批次模式下同一改动合法', node('check-diff.mjs', '--batch', base), 0, '通过');

base = freshRepo();
write('src/inventory/stock.go', 'y\n');
commit('x', 'src/inventory/stock.go');
expect('命中 restricted', node('check-diff.mjs', '--batch', base), 1, '命中 scope.restricted');

base = freshRepo();
write('deploy/prod.yaml', 'y\n');
commit('x', 'deploy/prod.yaml');
expect('命中 forbidden', node('check-diff.mjs', '--batch', base), 1, '命中 scope.forbidden');

base = freshRepo();
write('tests/order/create_test.go', 'y\n');
commit('x', 'tests/order/create_test.go');
expect('命中 protected（即使在 allowed 目录下）', node('check-diff.mjs', '--batch', base), 1, '命中 tests.protected');

base = freshRepo();
write('api/generated/order.pb.go', 'y\n');
commit('x', 'api/generated/order.pb.go');
expect('生成文件变更只提示', node('check-diff.mjs', '--batch', base), 0, '生成文件 api/generated/order.pb.go');

for (const [path, rule] of [
  ['deploy/prod.yaml', 'scope.forbidden'],
  ['src/inventory/stock.go', 'scope.restricted'],
  ['tests/order/create_test.go', 'tests.protected'],
]) {
  base = freshRepo();
  writeFileSync(join(CHANGE, 'boundary.yaml'), BOUNDARY.replace('path: api/generated/order.pb.go', `path: ${path}`));
  write(path, 'generated\n');
  commit('regenerate', path);
  for (const mode of ['T1', '--batch']) {
    expect(`${mode} 拦截生成文件 ${path}`, node('check-diff.mjs', mode, base), 1, path, `命中 ${rule}`);
  }
}

base = freshRepo();
git('mv', 'src/order/state.go', 'src/inventory/state.go');
git('commit', '-q', '-m', 'mv');
expect('重命名到受限目录', node('check-diff.mjs', '--batch', base), 1, 'src/inventory/state.go', '命中 scope.restricted');

base = freshRepo();
git('mv', 'src/inventory/stock.go', 'src/order/stock.go');
git('commit', '-q', '-m', 'mv');
expect('从受限目录重命名出来（原路径也要检查）', node('check-diff.mjs', '--batch', base), 1, 'R src/inventory/stock.go');

base = freshRepo();
write('src/order/state.go', 'y\n');
commit('a', 'src/order/state.go');
write('src/order/state.go', 'z\n');
commit('b', 'src/order/state.go');
expect('多个提交给出提示', node('check-diff.mjs', 'T1', base), 0, '共 2 个提交');

base = freshRepo();
write('src/order/state.go', 'y\n');
commit('a', 'src/order/state.go');
write('src/order/service.go', 'dirty\n');
write('src/order/untracked.go', 'new\n');
expect('未提交的改动', node('check-diff.mjs', 'T1', base), 1, '未提交的改动', 'src/order/service.go', 'src/order/untracked.go');
expect('--no-worktree 跳过', node('check-diff.mjs', 'T1', base, '--no-worktree'), 0, '通过');

base = freshRepo();
write('src/order/state.go', 'y\n');
commit('a', 'src/order/state.go');
write('.agents/changes/demo/execution/T1/brief.md', 'b\n');
expect('执行记录目录不算脏', node('check-diff.mjs', 'T1', base), 0, '通过');

base = freshRepo();
write('.agents/changes/demo/execution/T1/report.md', 'r\n');
commit('x', '.agents/changes/demo/execution/T1/report.md');
expect('提交执行记录', node('check-diff.mjs', '--batch', base), 1, '执行记录不得提交');

base = freshRepo();
git('add', '.agents/changes/demo/plan.md');
git('commit', '-q', '-m', 'x');
expect('提交变更文档', node('check-diff.mjs', '--batch', base), 1, '在实施阶段只读');

base = freshRepo();
expect('不存在的任务', node('check-diff.mjs', 'T9', base), 2, '没有任务 T9');
expect('缺参数', node('check-diff.mjs', 'T1'), 2, '用法');

// ------------------------------------------------------------ task-brief

base = freshRepo();
{
  const r = node('task-brief.mjs', 'T1');
  expect('生成简报', r, 0, 'execution/T1/brief.md');
  const brief = existsSync(join(CHANGE, 'execution/T1/brief.md')) ? readFileSync(join(CHANGE, 'execution/T1/brief.md'), 'utf8') : '';
  const b = { code: 0, out: brief };
  expect('简报含任务块与代码块原文', b, 0, '### T1 — 添加 Cancelled 状态', '`StatusCancelled`', '这是代码块里的示例');
  expect('简报不含其他任务', { code: 0, out: brief.includes('### T2') ? 'LEAK' : 'ok' }, 0, 'ok');
  expect('简报含本任务边界', b, 0, '- `src/order/state.go`', '- `deploy/**`', '- `tests/order/create_test.go`', '`make proto`');
  expect('简报含全局小节', b, 0, '错误信息使用英文小写', 'PB1 订单创建流程不变', 'S1 架构冲突', 'Go 1.22');
  expect('简报含追溯与依赖', b, 0, '追溯：R1', '依赖：无');
}
expect('任务不在当前批次', node('task-brief.mjs', 'T3'), 1, '属于批次 B2');
expect('任务不存在', node('task-brief.mjs', 'T9'), 1, '没有任务 T9');
writeFileSync(join(CHANGE, 'boundary.yaml'), BOUNDARY.replace('status: READY', 'status: BLOCKED'));
expect('计划不是 READY', node('task-brief.mjs', 'T1'), 1, '不是 READY');

// ------------------------------------------------------------ review-package

base = freshRepo();
write('src/order/state.go', 'line-changed\n');
commit('feat: t1 state', 'src/order/state.go');
{
  const r = node('review-package.mjs', 'T1', base, '--round', '2');
  expect('生成审查材料', r, 0, 'execution/T1/review-2.md', '边界检查：通过');
  const p = join(CHANGE, 'execution/T1/review-2.md');
  const doc = existsSync(p) ? readFileSync(p, 'utf8') : '';
  expect('审查材料内容', { code: 0, out: doc }, 0, '第 2 轮', 'feat: t1 state', '+line-changed', '通过  所有改动都在边界内');
}
write('src/inventory/stock.go', 'y\n');
commit('x', 'src/inventory/stock.go');
expect('批次审查材料带越界结论', node('review-package.mjs', '--batch', base), 0, 'execution/batch-B1/review-1.md', '边界检查：有越界');
expect('round 参数非法', node('review-package.mjs', 'T1', base, '--round', 'x'), 2, '用法');

rmSync(TMP, { recursive: true, force: true });
console.log(`${pass}/${total} 通过`);
process.exit(pass === total ? 0 : 1);
