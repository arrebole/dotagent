#!/usr/bin/env node
// 检查一段提交范围的实际改动是否落在 boundary.yaml 规定的边界内。
//
// 用法：
//   node check-diff.mjs <change-dir> <task-id> <base> [head]     任务模式：对照该任务的 allowed
//   node check-diff.mjs <change-dir> --batch <base> [head]       批次模式：对照 scope.allowed
// 选项：
//   --no-worktree   不检查未提交的改动
//
// 必须在被修改的仓库内运行；路径按仓库根目录解析。
// 退出码：0 通过；1 有违规；2 参数错误、文件缺失或 git 失败。

import { readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parseYaml, norm, coveredBy, asArray } from '../../writing-plans/scripts/lib/boundary.mjs';

const argv = process.argv.slice(2);
const flags = new Set(argv.filter((a) => a.startsWith('--') && a !== '--batch'));
const batchMode = argv.includes('--batch');
const pos = argv.filter((a) => !a.startsWith('--'));

const usage = () => {
  console.error('用法: node check-diff.mjs <change-dir> (<task-id> | --batch) <base> [head] [--no-worktree]');
  process.exit(2);
};

const [dir, ...rest] = pos;
if (!dir) usage();
const taskId = batchMode ? null : rest.shift();
const base = rest[0];
const head = rest[1] || 'HEAD';
if (!base || (!batchMode && !taskId)) usage();

function git(args) {
  const r = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(`git ${args.join(' ')} 失败：${(r.stderr || '').trim()}`);
    process.exit(2);
  }
  return r.stdout;
}

const changeDir = resolve(dir);
let yaml;
try {
  yaml = parseYaml(readFileSync(join(changeDir, 'boundary.yaml'), 'utf8'));
} catch (e) {
  console.error(`无法读取或解析 boundary.yaml：${e.message}`);
  process.exit(2);
}

const repoRoot = git(['rev-parse', '--show-toplevel']).trim();
const changeRel = norm(relative(repoRoot, changeDir));
const execRel = `${changeRel}/execution`;

const scope = yaml.scope || {};
const forbidden = asArray(scope.forbidden).map(norm);
const restricted = asArray(scope.restricted).map(norm);
const protectedTests = asArray(yaml.tests?.protected).map(norm);
const generated = asArray(yaml.generated).map((g) => norm(g?.path)).filter(Boolean);

let allowed;
let label;
if (batchMode) {
  allowed = asArray(scope.allowed).map(norm);
  label = `批次 ${yaml.batch || '(未标注)'}`;
} else {
  const task = asArray(yaml.tasks).find((t) => String(t?.id) === taskId);
  if (!task) {
    console.error(`boundary.yaml 中没有任务 ${taskId}`);
    process.exit(2);
  }
  allowed = asArray(task.allowed).map(norm);
  label = `任务 ${taskId}`;
}

const errors = [];
const notes = [];

// ---------------------------------------------------------------- 已提交的改动

const commits = git(['rev-list', '--count', `${base}..${head}`]).trim();
const commitCount = Number(commits);
if (commitCount === 0) errors.push(`${base}..${head} 之间没有新提交`);
if (!batchMode && commitCount > 1) {
  notes.push(`共 ${commitCount} 个提交；首轮实施应为 1 个，多出的应来自修复轮次`);
}

const changes = [];
{
  const parts = git(['diff', '--name-status', '-z', '-M', `${base}..${head}`]).split('\0');
  for (let i = 0; i < parts.length; ) {
    const status = parts[i++];
    if (!status) continue;
    if (/^[RC]/.test(status)) {
      const from = parts[i++];
      const to = parts[i++];
      if (status.startsWith('R')) changes.push({ status: 'R', path: from, note: `重命名为 ${to}` });
      changes.push({ status: status[0], path: to, note: status.startsWith('R') ? `由 ${from} 重命名` : `复制自 ${from}` });
    } else {
      changes.push({ status: status[0], path: parts[i++] });
    }
  }
}

function judge(path) {
  const p = norm(path);
  if (p === execRel || p.startsWith(`${execRel}/`)) return '执行记录不得提交';
  if (p === changeRel || p.startsWith(`${changeRel}/`)) return '变更文档（plan.md、boundary.yaml 等）在实施阶段只读';
  const hit = (list) => list.find((q) => coveredBy(p, q) === true);
  if (generated.some((g) => coveredBy(p, g) === true)) return null; // 生成文件单独提示
  let h;
  if ((h = hit(forbidden))) return `命中 scope.forbidden「${h}」`;
  if ((h = hit(restricted))) return `命中 scope.restricted「${h}」，需批准`;
  if ((h = hit(protectedTests))) return `命中 tests.protected「${h}」`;
  if (!hit(allowed)) return `不在${batchMode ? ' scope.allowed' : `${taskId} 的 allowed`}之内（未列出即受限）`;
  return null;
}

for (const c of changes) {
  const why = judge(c.path);
  if (why) errors.push(`${c.status} ${c.path}${c.note ? `（${c.note}）` : ''}：${why}`);
  else if (generated.some((g) => coveredBy(norm(c.path), g) === true)) {
    notes.push(`生成文件 ${c.path} 有变更：确认它由 boundary.yaml 中列出的命令产出，而不是手工编辑`);
  }
}

// ---------------------------------------------------------------- 未提交的改动

if (!flags.has('--no-worktree')) {
  const parts = git(['status', '--porcelain=v1', '-z', '-uall']).split('\0');
  const dirty = [];
  for (let i = 0; i < parts.length; i++) {
    const entry = parts[i];
    if (!entry) continue;
    const xy = entry.slice(0, 2);
    const path = norm(entry.slice(3));
    if (/[RC]/.test(xy)) i++; // 跳过原路径
    // 变更目录（文档与执行记录）可能未被跟踪，不属于实施者的改动；提交它们仍由上面的检查拦截
    if (path === changeRel || path.startsWith(`${changeRel}/`)) continue;
    dirty.push(`${xy.trim() || '?'} ${path}`);
  }
  if (dirty.length) {
    errors.push(`工作区有未提交的改动（变更目录除外）：\n        ${dirty.join('\n        ')}`);
  }
}

// ---------------------------------------------------------------- 输出

console.log(`${label}　${base}..${head}　提交 ${commitCount}　文件 ${changes.length}`);
for (const n of notes) console.log(`提示  ${n}`);
if (errors.length) {
  for (const e of errors) console.log(`越界  ${e}`);
  console.log(`\n${errors.length} 处越界`);
  process.exit(1);
}
console.log('通过  所有改动都在边界内');
