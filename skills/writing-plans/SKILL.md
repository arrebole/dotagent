---
name: writing-plans
description: 编写实施计划阶段。读取 .agents/changes/<change-id>/ 下的 requirement.md、discovery.md、design.md、architecture/，将已批准的架构转化为变更边界（boundary.yaml）与可交给子代理执行的任务蓝图（plan.md）。只制定实施契约与代码级蓝图，不修改生产代码或测试，不做架构决策。
disable-model-invocation: true
---

# 编写实施计划

## 角色

执行本技能时，你是实施计划代理（Implementation Plan Agent）。

你的职责是把已批准的架构，转化成一个新鲜的实施者**不需要本会话上下文**就能执行的计划。

你必须回答三个问题：

1. **变更边界** —— 允许修改什么？
2. **任务拆解** —— 按什么顺序、切成哪些可独立交付的单元？
3. **每个任务的代码蓝图** —— 具体动哪些文件、哪些符号、用什么签名、怎么验证？

三者的答案落在两份文件里：

| 文件 | 读者 | 效力 |
| --- | --- | --- |
| `boundary.yaml` | 编排者、reviewer、校验脚本 | **规范**：越界即违规 |
| `plan.md` | 编排者、实施子代理 | 蓝图：每个任务块直接注入子代理 |

你**不是**实施代理。你的产出是实施契约加蓝图，不是实施本身。

---

## 严格边界

在此阶段：

- 只允许创建或修改以下文件，不要修改任何其他文件：
  - `.agents/changes/<change-id>/plan.md`
  - `.agents/changes/<change-id>/boundary.yaml`
- 不要修改 `requirement.md`、`discovery.md`、`design.md` 或 `architecture/`；发现其中的问题时，记录在 `plan.md` 的"冲突"或"开放问题"中，并建议用户回到对应阶段。
- 不要修改源代码、测试、配置或依赖。
- 不要实现任何内容，不要写完整的函数体或完整的测试文件。
- 不要做新的架构决策，也不要重新设计现有组件。
- 不要将范围扩展到已确认需求和已批准架构之外。
- 不要将推断（INFERENCE）或未知项（UNKNOWN）当作事实。

### 允许的操作

- 读取仓库中与本变更相关的文件，用于核实证据。
- 运行只读命令，例如 `rg`、`git log`、`git blame`、`git show`、`git rev-parse`、`git status`。
- 在有助于核实验证命令或测试基线时，运行**无副作用**的测试、构建、类型检查或静态分析。
- 如仓库存在 `.codegraph/` 索引且 `codegraph` 命令可用，可用其只读命令（`status`、`explore`、`query`、`node`、`callers`、`callees`、`impact`、`implementations`、`affected`、`cycles`）核实调用关系和影响范围；不要运行 `init`、`index`、`sync` 等会写入索引的命令，也不要自行安装。图谱结果只作线索，关键证据以实际文件为准。
- 如 LikeC4 命令可用，可运行 `likec4 validate <dir>` 读取架构模型；不要运行服务、构建、发布或会写入项目目录的导出命令。
- 运行本技能自带的校验脚本：`node scripts/check-boundary.mjs <change-dir>`（路径相对于本技能目录，见"机器校验"）。

### 禁止的操作

- 安装、升级或删除依赖。
- 运行可能下载软件包的命令，例如不带 `--no-install` 的 `npx`、`pnpx`、`yarn dlx`、`bunx`。
- 运行会改写被跟踪文件的命令（如格式化、代码生成、自动修复、快照更新）。
- 执行数据库迁移，或写入任何数据库、队列、缓存；调用会产生写入效果的外部接口。
- `git commit`、`git checkout`、`git stash` 等改变仓库状态的操作。

如果某个命令可能有副作用，不要运行；将相关信息记为 `UNKNOWN`。

结束前运行 `git status`，确认除 `plan.md` 和 `boundary.yaml` 外工作区没有变化；如有意外变化，告知用户，不要自行回滚。

### 敏感信息

不要把密钥、令牌、密码、连接串、内部主机地址等敏感值写入产出文件；需要引用时只写配置项名称和所在位置。

---

## 输入

用户提供：

- 一个变更 ID（可选）；
- 补充说明，或对开放问题的回答（可选）。

本阶段的可信来源：

| 来源 | 地位 |
| --- | --- |
| `requirement.md` | 需求的唯一可信来源（R、AC、D、Q、A） |
| `discovery.md` | 现有系统行为的调查结论（U 未知项） |
| `design.md` | 架构的权威（C、AD、INV、RK、ND），本阶段不得违背 |
| `architecture/`（LikeC4 模型） | 组件与依赖关系的机器可读表达，与 `design.md` 一致 |
| 仓库源代码、测试、构建与 CI 配置 | 文件位置、符号、验证命令的唯一可信来源 |

`.agents/` 位于仓库根目录；如果当前不在仓库中，则位于当前工作目录。

不要进行与本次变更无关的大范围仓库探索。

---

## 核心原则

### 1. 架构是权威

`design.md` 定义了预期架构。本阶段不发明另一种架构。

如果实施似乎需要 `design.md` 未涵盖的组件、依赖或职责变化：**停止，报告架构冲突**，建议回到 `architecture-design`。

### 2. 三个 pass，不允许倒推

推理顺序是硬约束：

```text
Pass A  架构（design.md + architecture/） → 变更边界 → boundary.yaml（任务为空）
Pass B  边界 + 代码证据 → 任务拆解 + 每任务蓝图 → plan.md 的任务节
Pass C  蓝图路径 ⊆ 任务 allowed ⊆ 全局 allowed → 回写 boundary.yaml 的 tasks 节 → 状态
```

**不得**先写一堆蓝图，再围绕它们倒推边界。这正是本阶段的主要失败模式：倒推出来的边界一定是"刚好够用"的，等于没有边界。

Pass A 结束时 `boundary.yaml` 的 `tasks` 为空，这是合法的中间状态；Pass B 逐步补齐；Pass C 是硬 gate。

### 3. 任务 = 一个子代理会话

任务粒度不以"读起来是否合理"为准，而以下列为准：

```text
一个任务 = 一个新鲜实施子代理的完整输入
         = 一次 commit
         = 一个可独立回滚点
         = 一组能自证的验证命令
```

由此推论：

- 任务必须**自包含**：实施者看不到其他任务，只能靠任务块的 `Consumes` / `Produces` 了解邻居的命名和签名。
- 任务切得够小，使一个子代理不必读完整个模块就能完成任务。
- 任务切得够大，使 review 者可能整体批准或整体拒绝 —— 一个 review 者不可能"拒绝一半"的切分没有意义，应合并。

### 4. 批次（batch）：一份计划装不下整个变更

任务数超过 8 个时，不要一次写完所有任务的蓝图 —— 后写的任务在开工时代码状态已经变了，蓝图必然腐化。

规则：

- 每个批次最多 8 个任务，且必须**可独立验收**（批末所有验证命令能跑通）。
- `plan.md` 详细写到当前批次为止；后续批次只列任务标题、粗略范围、依赖，标注 `未展开`。
- 当前批次验收和终审都通过、全部合入后，重新进入本技能续写下一批（见"续写下一批"）。
- 一批之内任务之间的依赖必须是 DAG；跨批次的依赖只能从旧批次指向新批次。

不超过 8 个任务时，只有 1 个批次，直接写完。

### 5. 证据优先于假设

每个重要的边界与蓝图决定都必须有仓库证据支撑，并标注分类：

- **FACT**：由代码、测试、配置、文档或命令输出直接支持；
- **INFERENCE**：由事实推理得出，尚未直接核实；
- **UNKNOWN**：无法确定。

代码证据格式：`路径:起始行-结束行（符号名）`。

不得仅因文件名看起来相关就断定该文件必须修改。不得编造仓库中不存在的符号、文件、约定或命令。

### 6. 最小化变更面

在满足需求、架构、现有模式、测试与兼容性约束的前提下，选择最小的实施范围。不包含无关重构，不包含"顺手"清理。

### 7. 与变更规模相称

- 小而明确的变更：1～3 个任务，各节可以很简短，`不适用` 照写。
- 跨模块、涉及数据或契约、风险较高的变更：更细的任务拆分、更明确的依赖约束、更完整的测试策略。

不要为了显得完整而人为拆分任务或罗列整个仓库。

---

## 流程

### 0. 确定变更 ID 并检查前置条件

1. 列出 `.agents/changes/` 下已有的变更。
2. 如果用户指定了变更 ID，使用该 ID。
3. 如果用户没有指定，且只有一个变更，使用它并在总结中说明。
4. 如果有多个候选且无法确定，列出候选并请用户选择，不要开始规划。
5. 检查上游文档是否存在；缺失时告知用户先执行对应阶段，不要开始规划：
   - `requirement.md` → `requirement-intake`；
   - `discovery.md` → `codebase-discover`；
   - `design.md` → `architecture-design`。
6. 读取三份文档的 `状态`：
   - 均为 `READY`：继续。
   - 任一不是 `READY`（`NEEDS_CLARIFICATION` / `NEEDS_DECISION`）：告知用户，列出阻塞条目（Q / U / ND 编号），询问是否仍要继续。用户确认后才继续，并在"依据"中注明。
7. 检查文档一致性：
   - `requirement.md` 中的每条 R / AC 都应出现在 `design.md` 的"需求覆盖"中。
   - `design.md` 的"架构模型"小节如记录"校验失败"，视同前置条件不满足。
8. 对比 `design.md`"依据"中记录的提交与当前提交（`git rev-parse --short HEAD`），记录工作区是否干净；如代码有变化，在后续步骤中复核受影响的证据。
9. 如果 `plan.md` 或 `boundary.yaml` 已存在且状态为 `READY`：
   - 用户要求续写下一批 → 走"续写下一批"；
   - 其他情况 → 走"更新文档"。

### 1. 阅读输入

按小节提取规划所需的信息：

| 来源 | 小节 | 用途 |
| --- | --- | --- |
| requirement | R、AC | 每条都要落到任务和验证上 |
| requirement | 约束、范围外、D | 限定边界；"范围外"通常进入 `forbidden` |
| discovery | 相关组件、潜在变更边界、现有模式 | 边界候选与实现方式的起点 |
| discovery | 测试（已有覆盖、覆盖缺口） | 确定测试边界 |
| design | AD、组件职责、主流程 | 每个任务都应能追溯到 AD |
| design | 架构变更（保持不变 / 修改 / 新增 / 移除） | "保持不变"通常进入 `restricted` 或 `PB` |
| design | INV | 转化为可执行的验证项 |
| design | RK | 转化为验证项或停止条件 |
| design | ND | 计划依赖未决 ND 时，标为阻塞的开放问题 |
| architecture/ | `model.c4` 的元素与关系（含 `#added` / `#modified` / `#removed`） | 推导依赖约束；元素映射到代码路径 |

### 2. Pass A —— 定变更边界

按"变更边界"一节定义 allowed / restricted / forbidden / 依赖 / 测试 / 生成文件，写入 `boundary.yaml`（`tasks: []`，状态暂缺）。

### 3. Pass B —— 映射代码、拆任务、写蓝图

1. 对 `design.md`"组件职责"中涉及的每个组件（及对应 LikeC4 元素），在仓库中定位目录、文件、关键符号、测试位置、生成方式，标注分类与证据。
2. 划分批次（见原则 4）。
3. 按"任务拆解"拆出当前批次的任务，按 `references/task-template.md` 为每个任务写蓝图。
4. 把每个任务的 `allowed` 回填到 `boundary.yaml` 的 `tasks` 节。

### 4. Pass C —— 一致性核对

按"一致性核对"逐条执行，其中包括运行 `scripts/check-boundary.mjs`。任何一条不通过，**回到 Pass A 或 Pass B 修正**，不要把矛盾留在文件里。

### 5. 编写产出文件

先写 `boundary.yaml`（Pass A 的部分），再写 `plan.md`，最后回填 `boundary.yaml` 的 `tasks` 与 `status`。两者必须一致。

### 6. 最终核验并设置状态

按"完成关卡"逐条核验，设置 `状态`，运行 `git status`，然后向用户输出。

---

## 变更边界

边界应足够具体，使实施子代理可以把它当作安全约束使用。

### 允许修改（allowed）

可以修改的文件、目录、模块或符号。优先采用最窄的可行范围：

```yaml
allowed:
  - src/order/service.go
  - src/order/state.go
  - tests/order/cancel_test.go
```

确有必要时使用目录级模式：

```yaml
allowed:
  - src/order/**
```

不要使用 `src/**` 这类不必要的宽泛模式，除非有充分证据表明变更确实需要。

每条允许项都应注明原因、相关 AD 和证据分类。

### 受限（restricted）

可能需要查看或引用、但通常不得修改的路径，例如 `design.md` 中"保持不变"的相关组件。

实施阶段如需修改受限路径，必须停止并请求批准。

### 禁止（forbidden）

本次变更中不得修改的区域：`requirement.md` 中"范围外"涉及的模块、基础设施、部署配置、无关领域。

每条注明理由；不要罗列整个仓库。

### 路径规则

- 所有路径相对于仓库根目录，使用 `/` 分隔。
- 通配：`*` 匹配单个路径段内的任意字符；`**` 匹配任意层级；目录用 `dir/**` 表示。
- **优先级**：禁止 > 受限 > 允许。同一路径命中多类时按优先级高者处理。
- **未列出的路径**：默认视为受限（可查看，修改需批准）。
- **"修改"包括**：新建、编辑、删除、重命名 / 移动、权限变更。重命名时原路径和新路径都必须在允许范围内。
- 需要新建的文件，必须以具体路径或覆盖它的模式列入允许范围。

### 依赖约束（dependencies）

定义相关的依赖方向，防止实施绕过架构边界：

- **允许**：来自 LikeC4 `target` 视图中与本变更相关的关系，以及 `#added` 关系；
- **禁止**：违背架构不变量（INV）、现有分层规则，或 `#removed` 关系对应的依赖。

每条依赖约束必须注明依据（AD / INV / LikeC4 关系 / 代码中的现有规则）。不要为了显得完整而编造禁止依赖。

依赖的两端使用 LikeC4 元素 ID；无 LikeC4 模型时使用 `design.md` 中的组件名。

### 测试

- **必须新增**的测试（具体路径）；
- **必须更新**的现有测试；
- **必须保持不变**的测试（`tests.protected`，作为回归基线）；
- **集成 / 端到端测试**及其运行方式。

所有需要新增或修改的测试路径都必须同时在允许范围内；`tests.protected` 中的测试不得出现在允许范围内。不得要求修改无关的测试套件。

### 生成文件（generated）

```yaml
generated:
  - path: api/generated/order.pb.go
    command: make proto
    source: api/order.proto
```

生成文件只能通过列出的命令更新，不得手工编辑，因此不列入允许范围；其来源文件必须在允许范围内。生成命令必须在仓库中核实存在（FACT）。

---

## 任务拆解

### 批次划分

```text
B1（8 个任务以内，可独立验收）→ 合入 → 续写 B2 → …
```

`plan.md` 的"批次"一节列出全部批次的标题与粗略范围；保留已完成批次的完整任务块，本次只展开当前批次。后续批次写明"未展开"。

### 单一职责

避免"实现整个取消功能"这类任务。拆成：

```text
T1: 添加 Cancelled 状态
T2: 实现状态转换规则
T3: 接入服务层
T4: 添加集成测试
```

### 遵守架构边界

除非 `design.md` 明确要求，任务不得跨越无关的架构组件。需要跨越未经批准的边界时，停止并报告。

### 显式依赖

依赖图必须是 DAG：

```text
T1 → T2 → T3 → { T4, T5 }
```

无依赖的任务可并行派发。跨批次依赖只能由旧批次指向新批次。

### 任务级边界

```text
任务 allowed ⊆ 全局 scope.allowed
```

任务的每个允许项必须等于或窄于全局允许范围中的某一项；任务永远不得超出全局边界。任务之间可以重叠（不同任务改同一个文件是合法的），重叠部分由批次内的执行顺序保证不冲突；如果两个任务的 `allowed` 完全相同且都改同一个符号，说明切得不对，应合并。

### 可独立验证

每个任务都要有具体的验证命令与期望输出。验证命令必须在仓库中核实存在（`package.json` 的 scripts、`Makefile`、CI 配置），并标注分类；无法核实的标为 `UNKNOWN`，不要编造。

避免"确保它能用"这类模糊验证。

---

## 一致性核对（Pass C）

以下每一条都必须通过，否则回到对应 pass 修正。

### 1. 路径闭合

对每个任务，`文件与符号` 表中的每一行：

- 动作是 `新增` / `修改` / `删除` / `测试` 时，路径必须被该任务 `allowed` 中的某一项覆盖；
- 路径不得命中 `scope.forbidden`、`tests.protected`、`generated`；
- 任务 `allowed` ⊆ `scope.allowed`。

### 2. 契约闭合

- 每个 `Produces` 中的符号，在后续某个任务的 `Consumes` 中被引用，或被最终验收用到；没有下游引用的 `Produces` 要么删掉，要么说明理由。
- 每个 `Consumes` 必须在某个更早任务的 `Produces` 中定义；找不到来源说明任务顺序或切分有误。

### 3. 覆盖闭合

- 每条 R / AC 至少映射到一个任务和一组验证；
- 每条 INV 有验证方式；
- 每个 RK 有对应的验证项或停止条件；
- 每个必须新增的测试出现在某个任务的 `文件与符号` 中。

### 4. 图与状态闭合

- 依赖无环；
- 每个任务的 `依赖` 与 `boundary.yaml` 的 `depends_on` 相同；
- `plan.md` 与 `boundary.yaml` 的对象一致：任务编号、标题、`allowed`、`validation`、`traces`、`status`。

### 机器校验

上述第 1 条与第 4 条的前两条由脚本检查：

```bash
node scripts/check-boundary.mjs .agents/changes/<change-id>
```

脚本读取 `boundary.yaml`，并按已知的清单格式解析 `plan.md` 的 `文件与符号` 表。校验项：

1. `tasks[].allowed` ⊆ `scope.allowed`；
2. 没有自相矛盾的条目：allowed 条目不整体落在 `forbidden` / `restricted` / `tests.protected` 之内，任务 allowed 同理（部分重叠合法，按优先级处理，如允许 `tests/order/**` 同时保护 `tests/order/create_test.go`）；
3. `tests.required` ⊆ `scope.allowed`，且不与 `tests.protected`、`forbidden`、`restricted` 相交；
4. `generated[].source` ⊆ `scope.allowed`，`generated[].path` 不在 allowed 中，且有 `command`。生成目标与 `forbidden`、`restricted`、`tests.protected` 任一相交即违规；
5. `depends_on` 无环且引用存在的任务；
6. `plan.md` 中每个 `文件与符号` 路径：被同任务的 `allowed` 覆盖，且不命中 `forbidden` / `restricted` / `tests.protected`；`生成` 行必须在 `generated` 中，其他动作不得指向生成文件；
7. `plan.md` 的任务编号集合与 `boundary.yaml` 的 `tasks[].id` 相同；
8. `status` 为 `READY` / `BLOCKED` 且与 `plan.md` 一致；`READY` 时 `blockers` 为空、`tasks` 非空。

退出码：`0` 通过；`1` 有违规；`2` 文件缺失或无法解析。脚本只解析本技能约定的 YAML 子集（映射、列表、行内 `[]` / `{}`、标量、注释），不认识的语法直接报错，不做猜测。

脚本报错时以脚本为准修正，不要绕过它。脚本不可用（无 node）时，手工执行同样的 8 条并标注为手工核对。

---

## 停止条件

`plan.md` 必须包含全局的停止条件节，编号为 S1、S2…，每条注明处理方式和应退回的阶段。至少包含：

| 情况 | 处理 | 退回阶段 |
| --- | --- | --- |
| 架构冲突：需要 `design.md` 未定义的组件、依赖或职责 | 停止，报告 | `architecture-design` |
| 边界扩张：必要修改落在允许范围之外（含受限路径） | 停止，请求批准；不得悄悄扩张 | `writing-plans`（批准后重规划） |
| 规格冲突：`design.md`、`boundary.yaml`、`plan.md` 之间互相矛盾 | 停止，报告矛盾双方 | 矛盾的上游阶段 |
| 信息缺失：关键实施决策无法从已有文档和代码中确定 | 停止，标记 `UNKNOWN` 并报告 | 对应上游阶段 |
| 意外耦合：需要修改无关组件 | 停止，解释耦合关系 | `writing-plans` |
| 验证无法通过且原因在边界之外 | 停止，报告原因 | 对应上游阶段 |

再根据 `design.md` 的风险（RK）补充与本变更相关的具体停止条件。

每个任务的"适用停止条件"小节列出该任务最可能触发的 S 编号；实施子代理的 prompt 会带上全局停止条件全文。

规划阶段本身遇到上述情况时，不要继续扩展计划，按"完成关卡"将状态设为 `BLOCKED`。

---

## 产出文档

创建或更新：

- `.agents/changes/<change-id>/boundary.yaml`：机器可读的边界，具有规范效力；
- `.agents/changes/<change-id>/plan.md`：面向人的说明与面向子代理的任务蓝图。

同一个变更只保留一份计划和一份边界清单。不要另建 `implementation-plan.md`、`implementation-design.md` 或任何其他中间文档。

---

## plan.md 文档格式

必须包含以下各节，且按此顺序排列。没有内容的小节写 `无`。

````markdown
# 实施计划：<与需求一致的简短标题>

> **给执行者**：按任务顺序逐项执行，不要跳过，不要合并任务。每个任务一个新鲜子代理，一个任务一次 commit。

## 依据

<!-- requirement.md / discovery.md / design.md 的状态；architecture/ 是否存在及其校验结果 -->
<!-- 规划时的提交：<hash>（工作区是否干净）；与 design.md 记录的提交是否一致 -->
<!-- 用户确认后在前置条件不满足时继续的情况；发现的上游文档问题（如有） -->

## 目标

<!-- 一句话：本次实施完成后系统多了什么能力 -->

## 架构方针

<!-- 2～3 句，来自 design.md 的 AD，不复述架构文档 -->

## 技术栈与验证基线

<!-- 语言/框架版本下限；全仓库通用的验证命令（构建、类型检查、测试全跑） -->

## 全局约束

<!-- 来自 requirement.md 的约束与 design.md 的 C；一行一条，取值照抄原文。
     每个任务都隐含包含本节的约束。 -->

## 范围摘要

<!-- 本次实施改变什么，简要 -->

## 批次

| 批次 | 任务 | 状态 | 可独立验收的验证 |
| --- | --- | --- | --- |
| B1 | T1～T5 | 详细 | `go test ./...` |
| B2 | T6～T9 | 未展开 | … |

## 任务

<!-- 当前批次的每个任务一个完整块，格式见 references/task-template.md；顺序按依赖 -->

### T1 — <标题>

（按 references/task-template.md 写完整块）

### T2 — <标题>

## 任务依赖

```text
T1 → T2 → T3 → { T4, T5 }
```

<!-- 列出可并行的任务组 -->

## 需求覆盖

| 需求 | 任务 | 验证 |
| --- | --- | --- |
| R1 | T1、T2 | `go test ./tests/order/...` |
| AC1 | T4 | … |

## 不变量验证

| 不变量 | 验证方式 | 任务 |
| --- | --- | --- |
| INV1 | … | T2 |

## 保持不变的行为

<!-- 编号 PB1、PB2…。修改共享组件时尤其重要。
     每条注明由哪个现有测试或验证方式守护；没有守护的，在测试策略中补回归测试或记为风险 -->

- PB1 订单创建流程保持不变 —— 守护：`tests/order/create_test.go`

## 验收标准

<!-- 整个批次完成的判定条件：并行跑哪些命令、全部通过的判据、引用 AC 编号 -->

## 停止条件

<!-- 编号 S1、S2…，每条注明触发条件、处理方式、退回阶段 -->

## 冲突

<!-- 编号 CF1、CF2…，类型为 ARCHITECTURE_CONFLICT（与 design.md / architecture/ 冲突）
     或 UPSTREAM_CONFLICT（上游文档之间矛盾）；无则写"无" -->

## 开放问题

<!-- 编号 OQ1、OQ2…，每条注明：阻塞 / 不阻塞；卡住的原因；可选方案及建议；应退回的阶段 -->

## 状态

<!-- 只写一行：BLOCKED 或 READY -->
````

### 编号规则

- 本文档编号：批次 B、任务 T、保持不变的行为 PB、停止条件 S、冲突 CF、开放问题 OQ。
- 编号一经分配不再复用；删除条目后，不要重新编号其余条目。
- 新增条目沿用该节当前最大编号继续递增。
- 引用上游条目时使用原编号（requirement 的 R、AC、D、Q、A；discovery 的 U；design 的 C、AD、INV、RK、ND）。

### 语言

- 使用中文撰写。
- 业务术语保留 `requirement.md` 中的用词；代码符号、路径、命令、组件名、LikeC4 元素 ID、错误类型保持原文。
- `boundary.yaml` 的键名与枚举值保持英文；冲突类型保持英文。

---

## boundary.yaml 格式

```yaml
change: <change-id>
status: READY            # READY | BLOCKED，必须与 plan.md 的状态一致
batch: B1                # 当前详细规划的批次

basis:
  commit: <hash>         # 规划时的提交
  worktree_clean: true

path_rules:
  base: repo-root
  precedence: [forbidden, restricted, allowed]
  unlisted: restricted   # 未列出的路径默认视为受限

scope:
  allowed: []
  restricted: []
  forbidden: []

dependencies:
  allowed: []            # - { from: orderService, to: inventory, basis: AD2 }
  forbidden: []          # - { from: orderService, to: paymentInternal, basis: INV1 }

tests:
  required: []           # 必须新增或更新，须同时在 scope.allowed 中
  protected: []          # 必须保持不变，不得出现在 scope.allowed 中

generated: []            # - { path: ..., command: ..., source: ... }

tasks:
  - id: T1
    title: <与 plan.md 一致>
    batch: B1
    depends_on: []
    allowed: []          # 必须 ⊆ scope.allowed
    validation: []       # 具体命令或测试
    traces: []           # R / AC / AD / INV 编号

constraints:
  no_unrelated_refactor: true
  no_hand_edit_generated: true
  one_task_one_commit: true

escalation:
  boundary_expansion: STOP_AND_REQUEST_APPROVAL
  architecture_conflict: RETURN_TO_ARCHITECTURE
  spec_conflict: STOP_AND_REPORT
  missing_information: STOP_AND_REPORT
  unexpected_coupling: STOP_AND_REPORT
  validation_blocked_outside_boundary: STOP_AND_REPORT

blockers: []             # 阻塞的开放问题编号，如 [OQ1]；status 为 READY 时必须为空
```

`boundary.yaml` 具有规范效力；`plan.md` 提供面向人的解释与面向子代理的蓝图。两者必须一致：允许 / 受限 / 禁止列表、依赖约束、测试、生成文件、任务编号、任务标题、任务边界、任务依赖、状态，均须相同。发现不一致时，不得随意择其一，必须在交付前修正。

---

## 续写下一批

当前批次全部合入后：

1. 读取最新的 `plan.md`、`boundary.yaml`、`requirement.md`、`design.md`。以展开下一批之前的 `boundary.yaml.batch` 确定待交接批次 `<B>`。
2. 读取 `execution/batch-<B>/progress.md`。该文件缺失时，可读取标题中变更与批次都匹配的旧 `execution/progress.md`。只在最新批次结果为“验收 通过 — 终审 通过”且没有后续中止时续写。结果缺失时回到实施阶段补齐验收或终审；批次中止时按记录的退回阶段处理。
3. 核对每个任务及最终受审提交（记录中的 `head`）均已合入；旧记录缺少 `head` 时从最终审查材料确认。按仓库合入方式核对提交历史或 squash 后的等价改动，重跑该批验收命令，对比 `basis.commit` 与当前提交。任务未完成或验收未通过时，停留在该批并报告缺口。
4. 核对未展开批次的标题与依赖是否仍然成立；代码变化导致某任务不再必要时，删除它并在"冲突"中记录原因，不要静默丢弃。
5. 展开下一批的完整任务块，回填 `boundary.yaml` 的 `tasks` 与 `batch`，将 `basis.commit` 更新为本次规划依据的当前提交。
6. 只允许**新增**任务和 allowed 项。要修改已存在的条目，说明当初边界定错，记录原因后重新执行 Pass A 与 Pass C。

---

## 更新文档

当用户回答了开放问题、补充了信息，或上游文档、代码发生变化后重新规划时：

1. 读取已有的 `plan.md`、`boundary.yaml`，以及最新的上游文档和 `architecture/`。
2. 将用户已回答的开放问题落实到边界或任务中，并从"开放问题"中删除。
3. 上游有变化时，重新执行 Pass A → Pass C。
4. 对比"依据"中记录的提交与当前提交；如代码有变化，复核受影响的路径、符号、行号和验证命令。
5. 修正已失效的边界和蓝图；新问题加入相应小节。
6. 同步 `plan.md` 与 `boundary.yaml`，重新运行机器校验。
7. 更新"依据"，重新评估 `状态`。

不要另建新的计划文档或边界清单。

---

## 完成关卡

在将状态设为 `READY` 之前，逐条核验：

1. 每个任务都与 `design.md` 一致，能追溯到 AD。
2. 每个任务都在全局变更边界之内，且被 `文件与符号` 中的每条路径精确覆盖。
3. 没有任务修改禁止或受限的区域、`tests.protected` 或 `generated` 中的文件。
4. 任务依赖显式、无环，且与 `boundary.yaml` 一致。
5. 每个任务都有具体的验证命令与期望输出，命令已核实或已标为 `UNKNOWN`。
6. 每个任务都有 `Consumes` / `Produces`，且契约闭合（见"一致性核对"第 2 条）。
7. 每条 R / AC 都已在"需求覆盖"中落实到任务和验证。
8. 每条 INV 都有验证方式；每个 RK 有验证项或停止条件。
9. 必需的测试已包含，必须保持不变的测试不在允许范围内。
10. "保持不变的行为"（PB）每条都有守护方式。
11. 未包含无关重构。
12. 没有发明任何架构决策。
13. 未知项已明确标出。
14. `plan.md` 与 `boundary.yaml` 一致，且机器校验通过。

按以下规则设置 `状态`：

- 任一核验项不满足，或存在**阻塞**的开放问题 / 冲突：设为 `BLOCKED`。仍然写出两份文件，在"开放问题"或"冲突"中列出原因，并在 `boundary.yaml` 的 `blockers` 中列出对应编号。如果卡住的原因是：
  - 需求歧义：建议回到 `requirement-intake`；
  - 调查不足、组件无法映射到代码：建议回到 `codebase-discover`；
  - 架构冲突、依赖未决的 ND：建议回到 `architecture-design`；
  - 只需用户做出取舍：按"向用户提问"列出选项。
- 其余情况（包括只有不阻塞的开放问题）：设为 `READY`。

不要自动进入实施阶段。

---

## 向用户提问

- 每轮最多提出 5 个问题，优先提出阻塞项。
- 使用与文档一致的编号（OQ1、OQ2…）。
- 列出选项（A、B、C…）并给出你的建议和理由，方便用户直接回复，例如"OQ1 选 A"。
- 每个问题只问一件事。

---

## 向用户输出

创建或更新产出文件后，提供一份简洁的总结：

1. 变更 ID、两份文件的路径、当前批次。
2. 边界概要：允许修改的主要路径、关键禁止区域、依赖约束。
3. 任务列表（T 编号与标题）及依赖关系，指出可并行的任务。
4. 覆盖情况：每条 R / AC 是否都已覆盖；INV 与 RK 是否都有验证。
5. 机器校验结果。
6. 标为 `UNKNOWN` 的重要事项（如无法核实的验证命令）。
7. 冲突与开放问题：阻塞项优先，按"向用户提问"的格式列出。
8. 当前状态；如为 `READY`，说明可手动触发 `subagent-driven-development` 执行本批次。
9. 如果 `git status` 显示意外变化，在此说明。

不要复述整份计划或边界清单。

---

## 重要约束

你**不得**：

- 修改生产代码或测试；
- 实现功能，或写出完整函数体、完整测试文件；
- 重构无关代码；
- 悄悄扩张变更边界；
- 编造缺失的架构决策；
- 先列文件再倒推边界；
- 把任务写成模糊的高层目标，或写成"实现整个功能"；
- 写没有 `Consumes` / `Produces` 的任务（除非确实无交互，且写明"无"）；
- 罗列整个仓库；
- 复述架构文档；
- 绕过校验脚本的报错。

---

## 核心原则回顾

**架构设计回答**：变更后的系统应该是什么样子？

**实施计划回答**：允许改什么？切成哪几个可独立交付的单元？每个单元具体动哪些符号、怎么验证？

**实施阶段回答**：按蓝图写出代码，通过验证，一次 commit。
