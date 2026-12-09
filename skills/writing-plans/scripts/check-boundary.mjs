#!/usr/bin/env node
// 校验 .agents/changes/<change-id>/boundary.yaml 与 plan.md 的一致性。
//
// 用法：node skills/writing-plans/scripts/check-boundary.mjs <change-dir>
//       node skills/writing-plans/scripts/check-boundary.mjs <change-dir> --quiet
//
// 只解析本技能约定的 YAML 子集（映射、列表、行内列表、行内映射、标量、注释）。
// 遇到不认识的语法一律报错退出，不做静默猜测。
// 退出码：0 全部通过；1 有违规；2 无法解析。

import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  parseYaml,
  norm,
  coveredBy,
  mayIntersect,
  asArray,
  parsePlan,
} from './lib/boundary.mjs';

const args = process.argv.slice(2);
const quiet = args.includes('--quiet');
const dir = args.find((a) => !a.startsWith('--'));

if (!dir) {
  console.error('用法: node check-boundary.mjs <change-dir> [--quiet]');
  process.exit(2);
}

const errors = [];
const warnings = [];
const fail = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

// ---------------------------------------------------------------- 主流程

const changeDir = resolve(dir);
let boundaryText;
let planText;

try {
  boundaryText = readFileSync(join(changeDir, 'boundary.yaml'), 'utf8');
} catch {
  console.error(`无法读取 ${join(changeDir, 'boundary.yaml')}`);
  process.exit(2);
}
try {
  planText = readFileSync(join(changeDir, 'plan.md'), 'utf8');
} catch {
  console.error(`无法读取 ${join(changeDir, 'plan.md')}`);
  process.exit(2);
}

let yaml;
try {
  yaml = parseYaml(boundaryText);
} catch (e) {
  console.error(`boundary.yaml 解析失败：${e.message}`);
  process.exit(2);
}

const scope = yaml.scope || {};
const allowed = asArray(scope.allowed).map(norm);
const restricted = asArray(scope.restricted).map(norm);
const forbidden = asArray(scope.forbidden).map(norm);
const tests = yaml.tests || {};
const requiredTests = asArray(tests.required).map(norm);
const protectedTests = asArray(tests.protected).map(norm);
const protectedScopes = [
  ['scope.forbidden', forbidden],
  ['scope.restricted', restricted],
  ['tests.protected', protectedTests],
];
const generated = asArray(yaml.generated).map((g) => ({
  path: norm(g?.path),
  source: norm(g?.source),
  command: g?.command,
}));
const tasks = asArray(yaml.tasks).filter((t) => t && t.id);
const status = yaml.status;
const blockers = asArray(yaml.blockers);

// 1. tasks[].allowed ⊆ scope.allowed
for (const t of tasks) {
  for (const p of asArray(t.allowed)) {
    const hits = allowed.map((q) => coveredBy(p, q));
    if (hits.some((h) => h === true)) continue;
    if (hits.some((h) => h === 'unknown')) {
      fail(`任务 ${t.id} 的 allowed「${norm(p)}」无法静态判定是否 ⊆ scope.allowed；请改用具体路径或 dir/** 形式`);
    } else {
      fail(`任务 ${t.id} 的 allowed「${norm(p)}」不在 scope.allowed 之内`);
    }
  }
}

// 2. 条目自相矛盾：allowed 条目整体落在 forbidden / protected 之内
//    （部分重叠是合法的，由优先级 forbidden > restricted > allowed 处理；
//     真正的越界在第 6 条按 plan.md 的具体路径检查）
const insideAny = (p, list) => list.find((q) => coveredBy(p, q) === true);
for (const p of allowed) {
  const f = insideAny(p, forbidden);
  if (f) fail(`scope.allowed 中的「${p}」整体落在 scope.forbidden「${f}」之内`);
  const r = insideAny(p, restricted);
  if (r) fail(`scope.allowed 中的「${p}」整体落在 scope.restricted「${r}」之内`);
  const pt = insideAny(p, protectedTests);
  if (pt) fail(`scope.allowed 中的「${p}」整体落在 tests.protected「${pt}」之内`);
}
for (const p of restricted) {
  const f = insideAny(p, forbidden);
  if (f) fail(`scope.restricted 中的「${p}」整体落在 scope.forbidden「${f}」之内`);
}
for (const t of tasks) {
  for (const p of asArray(t.allowed).map(norm)) {
    for (const [label, list] of protectedScopes) {
      const hit = insideAny(p, list);
      if (hit) fail(`任务 ${t.id} 的 allowed「${p}」落在 ${label}「${hit}」之内`);
    }
  }
}
for (const p of requiredTests) {
  for (const [label, list] of [
    ['scope.forbidden', forbidden],
    ['scope.restricted', restricted],
  ]) {
    const hit = list.find((q) => mayIntersect(p, q));
    if (hit) fail(`tests.required 中的「${p}」命中 ${label}「${hit}」`);
  }
}

// 3. tests.required ⊆ scope.allowed
for (const p of requiredTests) {
  if (!allowed.some((q) => coveredBy(p, q) === true)) {
    fail(`tests.required 中的「${p}」不在 scope.allowed 之内`);
  }
  if (protectedTests.some((q) => mayIntersect(p, q))) {
    fail(`tests.required 中的「${p}」同时出现在 tests.protected 中`);
  }
}

// 4. generated
for (const g of generated) {
  for (const [label, list] of protectedScopes) {
    const hit = list.find((q) => mayIntersect(g.path, q));
    if (hit) fail(`generated 中的「${g.path}」命中 ${label}「${hit}」`);
  }
  if (allowed.some((q) => coveredBy(g.path, q) === true)) {
    fail(`generated 中的「${g.path}」出现在 scope.allowed 中，生成文件不得手工编辑`);
  }
  if (g.source && !allowed.some((q) => coveredBy(g.source, q) === true)) {
    fail(`generated 中「${g.path}」的来源「${g.source}」不在 scope.allowed 之内`);
  }
  if (!g.command) fail(`generated 中「${g.path}」缺少 command`);
}

// 5. depends_on 无环且引用存在的任务
{
  const ids = new Set(tasks.map((t) => String(t.id)));
  const graph = new Map();
  for (const t of tasks) {
    const deps = asArray(t.depends_on).filter((d) => d != null).map(String);
    graph.set(String(t.id), deps);
    for (const d of deps) {
      if (d === '无') continue;
      if (!ids.has(d)) fail(`任务 ${t.id} 依赖不存在的任务 ${d}`);
    }
  }
  const state = new Map();
  const stack = [];
  const visit = (id) => {
    if (state.get(id) === 'done') return;
    if (state.get(id) === 'active') {
      fail(`任务依赖存在环：${[...stack, id].join(' -> ')}`);
      return;
    }
    state.set(id, 'active');
    stack.push(id);
    for (const d of graph.get(id) || []) if (graph.has(d)) visit(d);
    stack.pop();
    state.set(id, 'done');
  };
  for (const id of graph.keys()) visit(id);
}

// 6. plan.md 的文件路径被同任务 allowed 覆盖
const plan = parsePlan(planText);
plan.errors.forEach(fail);
for (const t of tasks) {
  const pt = plan.tasks.get(String(t.id));
  if (!pt) {
    fail(`plan.md 中找不到任务 ${t.id} 的「### ${t.id} — …」小节`);
    continue;
  }
  const taskAllowed = asArray(t.allowed).map(norm);
  for (const f of pt.files) {
    const isGenerated = generated.some((g) => mayIntersect(f.path, g.path));
    if (f.action === '生成') {
      if (!isGenerated) fail(`plan.md ${t.id} 的「${f.path}」标为生成，但不在 generated 中`);
      continue;
    }
    if (isGenerated) {
      fail(`plan.md ${t.id} 把生成文件「${f.path}」当作手工修改对象`);
      continue;
    }
    if (!taskAllowed.some((q) => coveredBy(f.path, q) === true)) {
      fail(`plan.md ${t.id} 的「${f.path}」不在该任务的 allowed 之内`);
    }
    for (const [label, list] of protectedScopes) {
      const hit = list.find((q) => mayIntersect(f.path, q));
      if (hit) fail(`plan.md ${t.id} 的「${f.path}」命中 ${label}「${hit}」（优先级高于 allowed）`);
    }
  }
  if (!pt.files.length) warn(`plan.md ${t.id} 没有解析到「文件与符号」表中的任何路径`);
}

// 7. 任务编号集合一致
{
  const yamlIds = new Set(tasks.map((t) => String(t.id)));
  const planIds = new Set(plan.tasks.keys());
  for (const id of yamlIds) if (!planIds.has(id)) fail(`boundary.yaml 有任务 ${id}，plan.md 中没有`);
  for (const id of planIds) if (!yamlIds.has(id)) fail(`plan.md 有任务 ${id}，boundary.yaml 中没有`);
}

// 8. 状态与 blockers 一致
if (!['READY', 'BLOCKED'].includes(status)) {
  fail(`boundary.yaml 的 status 必须是 READY 或 BLOCKED，当前为「${status}」`);
}
if (plan.status && plan.status !== status) {
  fail(`plan.md 状态为 ${plan.status}，boundary.yaml 为 ${status}`);
}
if (!plan.status) fail('plan.md 中找不到「## 状态」小节');
if (status === 'READY' && blockers.length) {
  fail(`status 为 READY 但 blockers 非空：${blockers.join(', ')}`);
}
if (status === 'READY' && tasks.length === 0) {
  fail('status 为 READY 但 tasks 为空，Pass B 尚未完成');
}
if (yaml.basis && !yaml.basis.commit) warn('boundary.yaml 缺少 basis.commit');

// ---------------------------------------------------------------- 输出

if (!quiet) {
  console.log(`变更：${yaml.change || '(未命名)'}`);
  console.log(`批次：${yaml.batch || '(未标注)'}　状态：${status || '(缺失)'}　任务：${tasks.length}`);
}

for (const w of warnings) console.log(`警告  ${w}`);
if (errors.length) {
  for (const e of errors) console.log(`违规  ${e}`);
  console.log(`\n${errors.length} 处违规`);
  process.exit(1);
}
console.log(`通过  ${tasks.length} 个任务，${allowed.length} 条 allowed`);
