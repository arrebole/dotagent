#!/usr/bin/env node
// 从 plan.md 与 boundary.yaml 中抽取一个任务的全部需求，写成自包含的任务简报。
//
// 用法：node task-brief.mjs <change-dir> <task-id>
// 输出：<change-dir>/execution/<task-id>/brief.md，并在 stdout 打印该路径。
// 退出码：0 成功；1 计划内容不满足要求；2 参数错误或文件缺失。

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseYaml, parsePlan, planSections, asArray } from '../../writing-plans/scripts/lib/boundary.mjs';

const [dir, taskId] = process.argv.slice(2);
if (!dir || !taskId) {
  console.error('用法: node task-brief.mjs <change-dir> <task-id>');
  process.exit(2);
}

const changeDir = resolve(dir);
const read = (name) => {
  try {
    return readFileSync(join(changeDir, name), 'utf8');
  } catch {
    console.error(`无法读取 ${join(changeDir, name)}`);
    process.exit(2);
  }
};

const planText = read('plan.md');
let yaml;
try {
  yaml = parseYaml(read('boundary.yaml'));
} catch (e) {
  console.error(`boundary.yaml 解析失败：${e.message}`);
  process.exit(2);
}

const plan = parsePlan(planText);
const sections = planSections(planText);
const block = plan.tasks.get(taskId);
const task = asArray(yaml.tasks).find((t) => String(t?.id) === taskId);

const problems = [];
if (!block) problems.push(`plan.md 中没有任务 ${taskId}`);
if (!task) problems.push(`boundary.yaml 中没有任务 ${taskId}`);
if (yaml.status !== 'READY') problems.push(`boundary.yaml 状态为 ${yaml.status}，不是 READY`);
if (task && yaml.batch && task.batch && task.batch !== yaml.batch) {
  problems.push(`任务 ${taskId} 属于批次 ${task.batch}，当前批次是 ${yaml.batch}`);
}
if (problems.length) {
  for (const p of problems) console.error(p);
  process.exit(1);
}

const list = (items, empty = '无') => {
  const arr = asArray(items).filter((x) => x != null && x !== '');
  return arr.length ? arr.map((x) => `- \`${x}\``).join('\n') : empty;
};
const section = (name) => sections.get(name) || '无';
const generated = asArray(yaml.generated);

const brief = `# 任务简报：${block.title}

> 这份简报是你的全部需求。其中的取值（签名、名称、断言值、命令、期望输出）一律照抄，不要改写。
> 你看不到整份计划和其他任务；需要的邻居信息都在下面的 Consumes / Produces 里。

- 变更：\`${yaml.change}\`
- 批次：${task.batch || yaml.batch || '未标注'}
- 依赖：${asArray(task.depends_on).length ? asArray(task.depends_on).join('、') : '无'}
- 追溯：${asArray(task.traces).join('、') || '无'}

## 你的边界

这是硬约束。优先级：禁止 > 受限 > 允许；**未列出的路径一律视为受限**。
“修改”包括新建、编辑、删除、重命名（新旧路径都要在允许范围内）和权限变更。

### 允许修改（仅限本任务）

${list(task.allowed)}

### 禁止修改

${list(yaml.scope?.forbidden)}

### 受限（可以阅读，修改前必须停下报告）

${list(yaml.scope?.restricted)}

### 必须保持不变的测试

${list(yaml.tests?.protected)}

### 生成文件（只能通过命令更新，不得手工编辑）

${generated.length ? generated.map((g) => `- \`${g.path}\` ← \`${g.command}\`（来源 \`${g.source}\`）`).join('\n') : '无'}

需要修改上述允许范围之外的任何文件，就是触发了停止条件：停下，按报告格式返回 \`STOP\`，不要自己想办法绕过。

## 全局约束

${section('全局约束')}

## 技术栈与验证基线

${section('技术栈与验证基线')}

## 任务

${block.text}

## 保持不变的行为

${section('保持不变的行为')}

## 停止条件

${section('停止条件')}

## 提交规则

- 本任务恰好一次 commit，放在最后一步；修复轮次每轮再加一次 commit。
- 只用 \`git add <具体路径>\` 暂存本任务改动的文件；不要用 \`git add -A\`、\`git add .\` 或 \`git commit -a\`。
- 不要提交 \`.agents/\` 下的任何文件。
- 不要 amend、rebase、reset、push，不要切换分支。
- commit message 沿用仓库现有风格（参考 \`git log --oneline -10\`）；无法判断时用 \`type(scope): 描述\`。
`;

const outDir = join(changeDir, 'execution', taskId);
mkdirSync(outDir, { recursive: true });
const out = join(outDir, 'brief.md');
writeFileSync(out, brief);
console.log(out);
