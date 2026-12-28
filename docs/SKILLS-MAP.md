## SKILLS

| 项目 | 核心思想 | 关键词 |
| --- | --- | --- |
| **[superpowers](#obrasuperpowers)** | **不要让 Agent 直接写代码，用一套强制性的工程流程约束 Agent 从思考、规划到实现和验证。** | Workflow / TDD / Plan / Review |
| **[matt Pocock Skills](#mattpocockskills)** | **不要让 Agent 自己脑补需求，通过持续追问把模糊需求逼成明确的工程问题。** | Grill / Requirements / Reasoning |
| **[gstack](#garrytangstack)** | **让同一个 Agent 在不同阶段扮演不同专业角色，用“角色切换”模拟完整研发团队。** | CEO / Designer / Engineer / QA / Ship |
| **[pstack](#backnotproppstack)** | **不要只 Review 代码，要主动攻击自己的实现、寻找证据、验证假设，并把错误转化成长期工程规则。** | Interrogate / Verify / Correct / Architect |
| **[ponytail](#dietrichgebertponytail)** | **写新代码之前先寻找已有能力，优先复用、组合和简化，尽可能少写代码。** | Reuse / Simplicity / Anti-slop |
| **[ECC](#affaan-mecc)** | **把 Agent 从一个会写代码的模型，升级成一个拥有 Skills、Hooks、Agents、Memory 和自动化机制的工程运行时。** | Runtime / Hooks / Memory / Agents |


### [mattpocock/skills](https://github.com/mattpocock/skills)

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| `grill-me` | 生产力 | 调用追问原语，对想法或方案做一轮轮深度访谈 | 想法或方案还没理清，且不需要沉淀术语与决策文档时 |
| `handoff` | 生产力 | 把当前会话浓缩成一份自包含的交接文档，供新会话接着干 | 上下文将满、需要另起会话，或要把工作移交给另一个 Agent 时 |
| `teach` | 生产力 | 建立长期教学工作区，用 HTML 课程、参考材料与学习记录持续教一个主题 | 想分多次会话系统学习某项技能或概念时 |
| `to-questionnaire` | 生产力 | 把自己答不了的问题写成结构化调研问卷 | 关键决策或信息自己做不了主，需要向别人提问收集时 |
| `wait-what` | 生产力 | 打断当前回复，要求 Agent 用简明语言补齐背景重讲一遍 | 没看懂 Agent 在说什么，需要它换个说法重讲时 |
| `grilling` | 生产力 | 按设计树逐轮提问、给出推荐答案，把计划或决策问到没有未决分支 | 想对计划或决策做系统性追问，或被其他技能复用为底层原语时 |
| `writing-for-agents` | 生产力 | 面向 Agent 文档（Skill、`AGENTS.md` 等）的写作指南 | 新建或修改 Skill、`AGENTS.md`、`CLAUDE.md` 等指令文件时 |
| `setup-matt-pocock-skills` | 工程 | 一次性仓库配置：确定 Issue Tracker、Triage 标签与领域文档布局 | 在新仓库首次启用这套工程技能之前 |
| `ask-matt` | 工程 | 技能路由器：根据当前场景推荐该用的技能或完整流程 | 不确定该用哪个技能、或想了解技能之间怎么衔接时 |
| `grill-with-docs` | 工程 | 在追问中同步落盘：把术语与决策写进 `GLOSSARY.md` 和 ADR | 在代码库中启动新需求或重构，想边理清设计边沉淀文档时 |
| `wayfinder` | 工程 | 为大到单个会话装不下的工作绘制决策地图：拆成决策工单逐项解决 | 目标模糊且跨多个会话，需要先把路问清再开工时 |
| `triage` | 工程 | 按状态机分拣 Issue 与外部 PR：分类、验证、必要时追问，并写出 Agent 可执行的简报 | 仓库里的 Issue 或外部 PR 需要分类、核查与整理时 |
| `improve-codebase-architecture` | 工程 | 扫描代码库找可深化的浅模块，生成 HTML 报告并引导选定重构方向 | 想梳理架构、提高可测试性或 AI 可导航性时 |
| `to-spec` | 工程 | 把已有讨论综合成一份 Spec 并发布到 Issue Tracker | 方案已经聊清楚，需要固化成正式 Spec 时 |
| `to-tickets` | 工程 | 把 Spec 或计划拆成带阻塞依赖的垂直切片工单 | 准备多轮会话开发，需要把 Spec 拆成可逐个领取的工单时 |
| `implement` | 工程 | 按 Spec 或工单实现代码：TDD 推进、提交后用代码审查收尾 | 要在当前会话里完成一项具体开发或某个工单时 |
| `implement-spec` | 工程 | 把整份 Spec 的工单当作依赖图，派并行子 Agent 在集成分支上全部实现 | Spec 与工单已齐，想一次性交付整个功能时 |
| `retro` | 工程 | 复盘一次编码会话，提出可落地的 Agent 环境改进项 | 开发结束后想总结经验、优化 `AGENTS.md` 或自动化检查时 |
| `prototype` | 工程 | 写一次性原型代码，快速验证逻辑或 UI 的设计假设 | 方案还没把握，想先做个能跑的原型看看时 |
| `diagnosing-bugs` | 工程 | 分阶段排查疑难 Bug：建立复现回路，再假设、插桩、修复与回归测试 | 遇到难复现、原因不明的 Bug 或性能退化时 |
| `research` | 工程 | 派后台 Agent 查一手资料，把带引用的调研结果写成 Markdown 笔记 | 需要查证官方文档或源码，或把资料收集交给后台时 |
| `tdd` | 工程 | 红-绿-重构开发规范：先定测试接缝，再按切片写测试与实现 | 想测试先行做功能或修 Bug，或要写可靠的集成测试时 |
| `domain-modeling` | 工程 | 推敲业务术语与边界场景，维护 `GLOSSARY.md` 与 ADR | 在讨论业务术语、统一领域语言或记录架构决策时 |
| `codebase-design` | 工程 | 深模块设计的共享词汇与原则（模块、接口、深度、接缝等） | 设计模块接口、划分测试接缝或调整代码结构时 |
| `code-review` | 工程 | 从指定基线起并行审查代码规范与需求一致度，汇总成评审报告 | 想评审分支、PR 或一段改动时 |
| `pr` | 工程 | 按模板写 PR 描述：摘要、验证证据与合并风险 | 要撰写或润色 PR 正文时 |
| `wizard` | 工程 | 生成交互式 Bash 向导，一步步带人完成配置或迁移操作 | 有必须由人工执行的配置、密钥录入或迁移步骤时 |


### [obra/superpowers](https://github.com/obra/superpowers)

### [garrytan/gstack](https://github.com/garrytan/gstack)

### [backnotprop/pstack](https://github.com/backnotprop/pstack)

### [dietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)

### [affaan-m/ECC](https://github.com/affaan-m/ECC)