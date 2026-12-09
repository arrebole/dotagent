# 工作流

## 通用编码工作流V1

| 基于 skill 的静态编排工作流

每个阶段一个技能，均需手动触发（`/skill:<name>`）。产出统一放在 `.agents/changes/<change-id>/`，上一阶段的产出状态为 `READY` 后再进入下一阶段。

| 阶段 | 技能 | 产出 |
| --- | --- | --- |
| 需求对齐 | `requirement-intake` | `requirement.md` |
| 代码库调查 | `codebase-discover` | `discovery.md` |
| 架构设计 | `architecture-design` | `design.md`、`architecture/`（LikeC4） |
| 编写计划 | `writing-plans` | `boundary.yaml`、`plan.md` |
| 代码实现 | `subagent-driven-development` | 每个任务一次 commit；`execution/`（执行记录） |
| 代码审核 | （待实现） | |

```text
requirement-intake → codebase-discover → architecture-design → writing-plans ⇄ subagent-driven-development → 代码审核
                                                                     ↑                    │
                                                                     └── 下一批次 ─────────┘
```

### 编写计划

`writing-plans` 同时负责变更边界、任务拆分和每个任务的代码级蓝图。拆任务和写蓝图必须在同一个上下文里反复调整才能定下来，所以不再拆成两个阶段。

- `boundary.yaml` 规定全局和各任务允许修改的路径。生成命令的输出同样须避开禁止路径、受限路径和受保护测试。
- `plan.md` 中每个任务块自包含，直接交给一个新的实施子代理执行。
- 一个变更超过 8 个任务时分批：每次只详细写出当前批次。本批验收和终审均通过、提交合入后，再回到 `writing-plans` 续写下一批。
- 用 `skills/writing-plans/scripts/check-boundary.mjs` 机械校验两份文件是否一致。

### 代码实现

`subagent-driven-development` 作为编排者，按顺序把当前批次的任务逐个交给新的子代理，自己不写代码。支持 Claude Code 与 Codex。

- 每个任务：生成简报 → 实施子代理提交 → `check-diff.mjs` 检查是否越界 → 编排者重跑验证命令 → 审查子代理审查 → 有问题则修复，最多 3 轮。
- 每个任务首次审查覆盖任务起点到当前提交，包括首次越界或验证失败后的修复。已有完整审查结论后，复审覆盖此后尚未审查的改动。
- 批次末运行边界检查和验收命令，再用最强的模型做终审。终审要求修改时只修一轮，然后重新验收并终审整个批次；仍未通过或终审要求退回时，中止并记录退回阶段。
- 任务之间不停下来问用户；边界内的空白由编排者裁决并记录。命中停止条件时中止整个批次，退回对应阶段。
- 各批次的进度记录在 `execution/batch-<B>/progress.md`，中断后按批次恢复。旧版 `execution/progress.md` 仍按标题中的变更和批次读取。建议把 `.agents/changes/*/execution/` 加入 `.gitignore`。

### 停止与退回

任一阶段发现上游有问题，都不要自行修补，而是退回对应阶段：

| 问题 | 退回 |
| --- | --- |
| 需求歧义 | `requirement-intake` |
| 调查不足、组件无法对应到代码 | `codebase-discover` |
| 架构冲突、待定决策未解决 | `architecture-design` |
| 需要扩张边界、任务拆分不可行 | `writing-plans` |
