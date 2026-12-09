// check-boundary.mjs 的回归测试：对 fixtures/valid 做单点变异，断言退出码与报错内容。
// 用法：node skills/writing-plans/scripts/test/check-boundary.test.mjs

import { cpSync, rmSync, readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const SCRIPT = join(HERE, "..", "check-boundary.mjs");
const BASE = join(HERE, "fixtures", "valid");
const TMP = mkdtempSync(join(tmpdir(), "check-boundary-"));
const CASE = join(TMP, "case");

const edit = (file, fn) => (d) => writeFileSync(`${d}/${file}`, fn(readFileSync(`${d}/${file}`, 'utf8')));
const by = (file, from, to) => edit(file, (s) => {
  if (!(typeof from === 'string' ? s.includes(from) : from.test(s))) throw new Error(`变异未命中：${from}`);
  return s.replace(from, to);
});
const seq = (...fs) => (d) => fs.forEach((f) => f(d));
const Y = 'boundary.yaml';
const P = 'plan.md';
const T2_BLOCK = /### T2 — 接入服务层[\s\S]*?(?=## 状态)/;
const TASKS = /^tasks:\n[\s\S]*?^(?=constraints:)/m;

const cases = [
  ['基线通过', 0, '通过', () => {}],
  ['允许宽目录 + 禁止子目录 合法', 0, '通过',
    seq(by(Y, '    - .github/**', '    - .github/**\n    - src/order/legacy/**'))],
  ['任务 allowed 越出全局', 1, '不在 scope.allowed 之内',
    by(Y, '      - src/order/state.go', '      - lib/other.go')],
  ['全局 allowed 整体落在 forbidden 内', 1, '整体落在 scope.forbidden',
    by(Y, '    - api/order.proto', '    - api/order.proto\n    - deploy/prod.yaml')],
  ['任务 allowed 落在 forbidden 内', 1, '落在 scope.forbidden',
    by(Y, '      - src/order/state.go', '      - .github/workflows/ci.yml')],
  ['任务 allowed 落在 protected 内', 1, '落在 tests.protected',
    by(Y, '      - tests/order/**', '      - tests/order/create_test.go')],
  ['plan 路径命中 protected', 1, '命中 tests.protected',
    by(P, '`tests/order/cancel_test.go`', '`tests/order/create_test.go`')],
  ['plan 路径命中 restricted', 1, '命中 scope.restricted',
    seq(by(Y, '    - src/inventory/**', '    - src/order/service.go'))],
  ['tests.required 不在 allowed', 1, '「build/x_test.go」不在',
    by(Y, '    - tests/order/cancel_test.go', '    - build/x_test.go')],
  ['required 与 protected 相交', 1, '同时出现在 tests.protected',
    by(Y, '    - tests/order/cancel_test.go\n  protected', '    - tests/order/create_test.go\n  protected')],
  ['generated 进入 allowed', 1, '生成文件不得手工编辑',
    by(Y, '    - api/order.proto', '    - api/order.proto\n    - api/generated/order.pb.go')],
  ['generated 缺 command', 1, '缺少 command', by(Y, '    command: make proto\n', '')],
  ['生成目标命中禁止目录', 1, 'generated 中的「deploy/order.pb.go」命中 scope.forbidden',
    by(Y, 'path: api/generated/order.pb.go', 'path: deploy/order.pb.go')],
  ['生成目标命中受限目录', 1, '命中 scope.restricted',
    by(Y, 'path: api/generated/order.pb.go', 'path: src/inventory/order.pb.go')],
  ['生成目标覆盖受保护的测试', 1, '命中 tests.protected',
    by(Y, 'path: api/generated/order.pb.go', 'path: tests/order/**')],
  ['含问号的生成模式和禁止模式相交', 1, '命中 scope.forbidden',
    seq(by(Y, 'path: api/generated/order.pb.go', 'path: api/v?/order.pb.go'),
        by(Y, '    - deploy/**', '    - api/v2/**'))],
  ['generated 来源不在 allowed', 1, '来源「api/order.proto」不在',
    by(Y, '    - api/order.proto\n', '')],
  ['依赖成环', 1, '任务依赖存在环',
    by(Y, /(- id: T1[\s\S]*?depends_on: )\[\]/, '$1[T2]')],
  ['依赖不存在的任务', 1, '依赖不存在的任务 T9', by(Y, 'depends_on: [T1]', 'depends_on: [T9]')],
  ['plan 路径未被任务 allowed 覆盖', 1, '不在该任务的 allowed 之内',
    by(P, '`src/order/state.go` |', '`src/order/service.go` |')],
  ['plan 手工改生成文件', 1, '当作手工修改对象',
    by(P, '| 修改 | `src/order/state.go`', '| 修改 | `api/generated/order.pb.go`')],
  ['plan 生成行不在 generated', 1, '不在 generated 中',
    by(P, '| 修改 | `src/order/state.go`', '| 生成 | `src/order/state.go`')],
  ['plan 缺任务', 1, 'plan.md 中找不到任务 T2', by(P, T2_BLOCK, '')],
  ['plan 多出任务', 1, 'boundary.yaml 中没有',
    by(P, '## 状态', '### T3 — 多余\n\n#### 文件与符号\n\n| 动作 | 路径 | 符号 | 允许项 |\n| --- | --- | --- | --- |\n| 修改 | `src/order/state.go` | x | y |\n\n## 状态')],
  ['状态不一致', 1, 'plan.md 状态为 BLOCKED', by(P, '## 状态\n\nREADY', '## 状态\n\nBLOCKED')],
  ['READY 但 blockers 非空', 1, 'blockers 非空', by(Y, /^blockers: \[\]/m, 'blockers: [OQ1]')],
  ['READY 但 tasks 为空', 1, 'tasks 为空', by(Y, TASKS, 'tasks: []\n\n')],
  ['无法静态判定的 glob', 1, '无法静态判定',
    by(Y, '      - src/order/state.go', '      - src/**/x.go')],
  ['tab 缩进', 2, '请使用空格缩进', edit(Y, (s) => s + '\tfoo: 1\n')],
  ['缩进错乱', 2, '缩进不一致', edit(Y, (s) => s + '  oops\n')],
  ['缺 plan.md', 2, '无法读取', (d) => rmSync(`${d}/plan.md`)],
  ['Pass A 中间态（BLOCKED、无任务）', 0, '通过', seq(
    by(Y, TASKS, 'tasks: []\n\n'),
    by(Y, /^status: READY/m, 'status: BLOCKED'),
    by(Y, /^blockers: \[\]/m, 'blockers: [OQ1]'),
    by(P, /### T1 —[\s\S]*?(?=## 状态)/, ''),
    by(P, '## 状态\n\nREADY', '## 状态\n\nBLOCKED'),
  )],
  ["代码块内的 ### T9 不算任务", 0, "通过",
    by(P, "## 状态", "## 任务依赖\n\n```markdown\n### T9 — 示例\n```\n\n## 状态")],
  ["代码块内的文件行不算路径", 0, "通过",
    by(P, "| 测试 | `tests/order/cancel_test.go`", "```text\n| 修改 | lib/evil.go | x | y |\n```\n\n| 测试 | `tests/order/cancel_test.go`")],
];

let pass = 0;
for (const [name, want, needle, mutate] of cases) {
  rmSync(CASE, { recursive: true, force: true });
  cpSync(BASE, CASE, { recursive: true });
  try { mutate(CASE); } catch (e) { console.log(`FAIL ${name}: ${e.message}`); continue; }
  const r = spawnSync('node', [SCRIPT, CASE], { encoding: 'utf8' });
  const out = r.stdout + r.stderr;
  if (r.status === want && out.includes(needle)) pass++;
  else console.log(`FAIL ${name}（exit=${r.status}，期望 ${want}，需含「${needle}」）\n${out.replace(/^/gm, '     ')}`);
}
rmSync(TMP, { recursive: true, force: true });
console.log(`${pass}/${cases.length} 通过`);
process.exit(pass === cases.length ? 0 : 1);
