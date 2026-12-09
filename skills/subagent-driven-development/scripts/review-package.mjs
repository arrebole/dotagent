#!/usr/bin/env node
// 把一段提交范围打包成审查材料文件：提交列表、改动统计、边界检查结果、完整 diff。
// diff 写进文件而不是打印出来，编排者的上下文里只留下文件路径。
//
// 用法：
//   node review-package.mjs <change-dir> <task-id> <base> [head] [--round N]
//   node review-package.mjs <change-dir> --batch <base> [head] [--round N]
// 输出：
//   任务：<change-dir>/execution/<task-id>/review-<N>.md
//   批次：<change-dir>/execution/batch-<B>/review-<N>.md
// stdout 打印文件路径、大小与边界检查结论。
// 退出码：0 已生成（无论边界检查是否通过）；2 参数错误或 git 失败。

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseYaml } from '../../writing-plans/scripts/lib/boundary.mjs';

const argv = process.argv.slice(2);
const batchMode = argv.includes('--batch');
const roundIdx = argv.indexOf('--round');
const round = roundIdx >= 0 ? Number(argv[roundIdx + 1]) : 1;
const pos = argv.filter((a, i) => !a.startsWith('--') && !(roundIdx >= 0 && i === roundIdx + 1));

const [dir, ...rest] = pos;
const taskId = batchMode ? null : rest.shift();
const base = rest[0];
const head = rest[1] || 'HEAD';
if (!dir || !base || (!batchMode && !taskId) || !Number.isInteger(round) || round < 1) {
  console.error('用法: node review-package.mjs <change-dir> (<task-id> | --batch) <base> [head] [--round N]');
  process.exit(2);
}

function git(args) {
  const r = spawnSync('git', args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(`git ${args.join(' ')} 失败：${(r.stderr || '').trim()}`);
    process.exit(2);
  }
  return r.stdout;
}

const changeDir = resolve(dir);
let batch = 'B1';
try {
  batch = parseYaml(readFileSync(join(changeDir, 'boundary.yaml'), 'utf8')).batch || batch;
} catch {
  // 批次名只用于目录名，读取失败时使用默认值
}

const range = `${base}..${head}`;
const here = dirname(fileURLToPath(import.meta.url));
const check = spawnSync(
  'node',
  [join(here, 'check-diff.mjs'), changeDir, ...(batchMode ? ['--batch'] : [taskId]), base, head, '--no-worktree'],
  { encoding: 'utf8' },
);
const checkOut = (check.stdout + check.stderr).trim();
const verdict = check.status === 0 ? '通过' : check.status === 1 ? '有越界' : '检查失败';

const doc = `# 审查材料：${batchMode ? `批次 ${batch}` : `任务 ${taskId}`}（第 ${round} 轮）

- 范围：\`${range}\`
- 边界检查：${verdict}

## 提交

\`\`\`text
${git(['log', '--format=%h %s', '--reverse', range]).trim() || '（无）'}
\`\`\`

## 改动统计

\`\`\`text
${git(['diff', '--stat', '-M', range]).trim() || '（无）'}
\`\`\`

## 边界检查

\`\`\`text
${checkOut}
\`\`\`

## Diff

\`\`\`diff
${git(['diff', '-M', '-U10', range])}\`\`\`
`;

const outDir = join(changeDir, 'execution', batchMode ? `batch-${batch}` : taskId);
mkdirSync(outDir, { recursive: true });
const out = join(outDir, `review-${round}.md`);
writeFileSync(out, doc);
console.log(`${out}（${Math.ceil(Buffer.byteLength(doc) / 1024)} KB，边界检查：${verdict}）`);
