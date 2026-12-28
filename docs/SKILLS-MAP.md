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
| [`grill-me`](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) | 生产力 | 调用追问原语，对想法或方案做一轮轮深度访谈 | 想法或方案还没理清，且不需要沉淀术语与决策文档时 |
| [`handoff`](https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md) | 生产力 | 把当前会话浓缩成一份自包含的交接文档，供新会话接着干 | 上下文将满、需要另起会话，或要把工作移交给另一个 Agent 时 |
| [`teach`](https://github.com/mattpocock/skills/blob/main/skills/productivity/teach/SKILL.md) | 生产力 | 建立长期教学工作区，用 HTML 课程、参考材料与学习记录持续教一个主题 | 想分多次会话系统学习某项技能或概念时 |
| [`to-questionnaire`](https://github.com/mattpocock/skills/blob/main/skills/productivity/to-questionnaire/SKILL.md) | 生产力 | 把自己答不了的问题写成结构化调研问卷 | 关键决策或信息自己做不了主，需要向别人提问收集时 |
| [`wait-what`](https://github.com/mattpocock/skills/blob/main/skills/productivity/wait-what/SKILL.md) | 生产力 | 打断当前回复，要求 Agent 用简明语言补齐背景重讲一遍 | 没看懂 Agent 在说什么，需要它换个说法重讲时 |
| [`grilling`](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md) | 生产力 | 按设计树逐轮提问、给出推荐答案，把计划或决策问到没有未决分支 | 想对计划或决策做系统性追问，或被其他技能复用为底层原语时 |
| [`writing-for-agents`](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md) | 生产力 | 面向 Agent 文档（Skill、`AGENTS.md` 等）的写作指南 | 新建或修改 Skill、`AGENTS.md`、`CLAUDE.md` 等指令文件时 |
| [`setup-matt-pocock-skills`](https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md) | 工程 | 一次性仓库配置：确定 Issue Tracker、Triage 标签与领域文档布局 | 在新仓库首次启用这套工程技能之前 |
| [`ask-matt`](https://github.com/mattpocock/skills/blob/main/skills/engineering/ask-matt/SKILL.md) | 工程 | 技能路由器：根据当前场景推荐该用的技能或完整流程 | 不确定该用哪个技能、或想了解技能之间怎么衔接时 |
| [`grill-with-docs`](https://github.com/mattpocock/skills/blob/main/skills/engineering/grill-with-docs/SKILL.md) | 工程 | 在追问中同步落盘：把术语与决策写进 `GLOSSARY.md` 和 ADR | 在代码库中启动新需求或重构，想边理清设计边沉淀文档时 |
| [`wayfinder`](https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md) | 工程 | 为大到单个会话装不下的工作绘制决策地图：拆成决策工单逐项解决 | 目标模糊且跨多个会话，需要先把路问清再开工时 |
| [`triage`](https://github.com/mattpocock/skills/blob/main/skills/engineering/triage/SKILL.md) | 工程 | 按状态机分拣 Issue 与外部 PR：分类、验证、必要时追问，并写出 Agent 可执行的简报 | 仓库里的 Issue 或外部 PR 需要分类、核查与整理时 |
| [`improve-codebase-architecture`](https://github.com/mattpocock/skills/blob/main/skills/engineering/improve-codebase-architecture/SKILL.md) | 工程 | 扫描代码库找可深化的浅模块，生成 HTML 报告并引导选定重构方向 | 想梳理架构、提高可测试性或 AI 可导航性时 |
| [`to-spec`](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md) | 工程 | 把已有讨论综合成一份 Spec 并发布到 Issue Tracker | 方案已经聊清楚，需要固化成正式 Spec 时 |
| [`to-tickets`](https://github.com/mattpocock/skills/blob/main/skills/engineering/to-tickets/SKILL.md) | 工程 | 把 Spec 或计划拆成带阻塞依赖的垂直切片工单 | 准备多轮会话开发，需要把 Spec 拆成可逐个领取的工单时 |
| [`implement`](https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md) | 工程 | 按 Spec 或工单实现代码：TDD 推进、提交后用代码审查收尾 | 要在当前会话里完成一项具体开发或某个工单时 |
| [`implement-spec`](https://github.com/mattpocock/skills/blob/main/skills/engineering/implement-spec/SKILL.md) | 工程 | 把整份 Spec 的工单当作依赖图，派并行子 Agent 在集成分支上全部实现 | Spec 与工单已齐，想一次性交付整个功能时 |
| [`retro`](https://github.com/mattpocock/skills/blob/main/skills/engineering/retro/SKILL.md) | 工程 | 复盘一次编码会话，提出可落地的 Agent 环境改进项 | 开发结束后想总结经验、优化 `AGENTS.md` 或自动化检查时 |
| [`prototype`](https://github.com/mattpocock/skills/blob/main/skills/engineering/prototype/SKILL.md) | 工程 | 写一次性原型代码，快速验证逻辑或 UI 的设计假设 | 方案还没把握，想先做个能跑的原型看看时 |
| [`diagnosing-bugs`](https://github.com/mattpocock/skills/blob/main/skills/engineering/diagnosing-bugs/SKILL.md) | 工程 | 分阶段排查疑难 Bug：建立复现回路，再假设、插桩、修复与回归测试 | 遇到难复现、原因不明的 Bug 或性能退化时 |
| [`research`](https://github.com/mattpocock/skills/blob/main/skills/engineering/research/SKILL.md) | 工程 | 派后台 Agent 查一手资料，把带引用的调研结果写成 Markdown 笔记 | 需要查证官方文档或源码，或把资料收集交给后台时 |
| [`tdd`](https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md) | 工程 | 红-绿-重构开发规范：先定测试接缝，再按切片写测试与实现 | 想测试先行做功能或修 Bug，或要写可靠的集成测试时 |
| [`domain-modeling`](https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/SKILL.md) | 工程 | 推敲业务术语与边界场景，维护 `GLOSSARY.md` 与 ADR | 在讨论业务术语、统一领域语言或记录架构决策时 |
| [`codebase-design`](https://github.com/mattpocock/skills/blob/main/skills/engineering/codebase-design/SKILL.md) | 工程 | 深模块设计的共享词汇与原则（模块、接口、深度、接缝等） | 设计模块接口、划分测试接缝或调整代码结构时 |
| [`code-review`](https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md) | 工程 | 从指定基线起并行审查代码规范与需求一致度，汇总成评审报告 | 想评审分支、PR 或一段改动时 |
| [`pr`](https://github.com/mattpocock/skills/blob/main/skills/engineering/pr/SKILL.md) | 工程 | 按模板写 PR 描述：摘要、验证证据与合并风险 | 要撰写或润色 PR 正文时 |
| [`wizard`](https://github.com/mattpocock/skills/blob/main/skills/engineering/wizard/SKILL.md) | 工程 | 生成交互式 Bash 向导，一步步带人完成配置或迁移操作 | 有必须由人工执行的配置、密钥录入或迁移步骤时 |


### [obra/superpowers](https://github.com/obra/superpowers)

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`using-superpowers`](https://github.com/obra/superpowers/blob/main/skills/using-superpowers/SKILL.md) | 流程 | 检查当前任务适用的技能及调用顺序 | 开始新会话、准备回复或操作前 |
| [`brainstorming`](https://github.com/obra/superpowers/blob/main/skills/brainstorming/SKILL.md) | 设计 | 追问需求、比较方案并逐段确认设计 | 新功能或行为变更还没定案时 |
| [`writing-plans`](https://github.com/obra/superpowers/blob/main/skills/writing-plans/SKILL.md) | 规划 | 把设计拆成含文件路径、操作与验证命令的小任务 | 需求已明确，准备分步实施时 |
| [`using-git-worktrees`](https://github.com/obra/superpowers/blob/main/skills/using-git-worktrees/SKILL.md) | 开发 | 创建隔离工作区并确认测试基线 | 要并行开发或保留当前工作区时 |
| [`executing-plans`](https://github.com/obra/superpowers/blob/main/skills/executing-plans/SKILL.md) | 开发 | 复核已有计划，逐项执行并验证结果 | 在独立会话中接手实施计划时 |
| [`subagent-driven-development`](https://github.com/obra/superpowers/blob/main/skills/subagent-driven-development/SKILL.md) | 协作 | 每项任务交给新子 Agent，分别审查需求符合度和代码质量 | 在当前会话内逐项交付计划时 |
| [`dispatching-parallel-agents`](https://github.com/obra/superpowers/blob/main/skills/dispatching-parallel-agents/SKILL.md) | 协作 | 将互不依赖的问题分派给多个 Agent，再整合结果 | 多组失败可以独立调查时 |
| [`test-driven-development`](https://github.com/obra/superpowers/blob/main/skills/test-driven-development/SKILL.md) | 测试 | 先确认测试按预期失败，再写最小实现并重构 | 开发功能或修复缺陷前 |
| [`systematic-debugging`](https://github.com/obra/superpowers/blob/main/skills/systematic-debugging/SKILL.md) | 排障 | 收集证据、对比正常路径、检验根因假设 | 测试失败或行为异常，尚不清楚原因时 |
| [`requesting-code-review`](https://github.com/obra/superpowers/blob/main/skills/requesting-code-review/SKILL.md) | 审查 | 给审查者提供需求、改动范围与提交基线 | 关键任务完成或合并前 |
| [`receiving-code-review`](https://github.com/obra/superpowers/blob/main/skills/receiving-code-review/SKILL.md) | 审查 | 逐条验证反馈的技术依据，再决定如何修改 | 收到评审意见，尤其是建议有歧义时 |
| [`verification-before-completion`](https://github.com/obra/superpowers/blob/main/skills/verification-before-completion/SKILL.md) | 验证 | 重新运行验证命令，用实际输出支撑结论 | 声称已修复、已通过或准备提交前 |
| [`finishing-a-development-branch`](https://github.com/obra/superpowers/blob/main/skills/finishing-a-development-branch/SKILL.md) | 交付 | 验证测试后选择合并、提 PR、保留或丢弃分支 | 开发结束，需要处理分支和工作区时 |
| [`writing-skills`](https://github.com/obra/superpowers/blob/main/skills/writing-skills/SKILL.md) | 技能维护 | 用压力场景测试技能指令并修补遗漏 | 编写、修改或发布技能时 |
| [`diagnosing-superpowers`](https://github.com/obra/superpowers/blob/main/skills/diagnosing-superpowers/SKILL.md) | 排障 | 回看会话记录，分析工程流程在哪一步失效 | Agent 重复劳动、忽略计划或执行不顺时 |

### [garrytan/gstack](https://github.com/garrytan/gstack)

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`gstack`](https://github.com/garrytan/gstack/blob/main/SKILL.md) | 导航 | 根据任务推荐规划、设计、审查或交付技能 | 不确定从哪个命令开始时 |
| [`office-hours`](https://github.com/garrytan/gstack/blob/main/office-hours/SKILL.md) | 产品 | 追问真实需求，区分创业验证与个人项目探索 | 判断一个想法值不值得做时 |
| [`spec`](https://github.com/garrytan/gstack/blob/main/spec/SKILL.md) | 产品 | 把模糊意图写成可执行的规格或工单 | 准备明确范围和验收条件时 |
| [`autoplan`](https://github.com/garrytan/gstack/blob/main/autoplan/SKILL.md) | 规划 | 汇总 CEO、设计、工程和开发者体验四轮评审 | 想一次审定跨角色方案时 |
| [`plan-ceo-review`](https://github.com/garrytan/gstack/blob/main/plan-ceo-review/SKILL.md) | 规划 | 从创始人角度挑战目标和范围 | 需要决定扩大、聚焦还是缩减投入时 |
| [`plan-design-review`](https://github.com/garrytan/gstack/blob/main/plan-design-review/SKILL.md) | 规划 | 逐项评审交互、界面状态和视觉层次 | 设计还在计划阶段时 |
| [`plan-eng-review`](https://github.com/garrytan/gstack/blob/main/plan-eng-review/SKILL.md) | 规划 | 审查架构、数据流、边界条件和测试计划 | 编码前确认技术可行性时 |
| [`plan-devex-review`](https://github.com/garrytan/gstack/blob/main/plan-devex-review/SKILL.md) | 规划 | 从开发者视角检查接入流程与接口设计 | 规划 API、SDK 或 CLI 时 |
| [`plan-tune`](https://github.com/garrytan/gstack/blob/main/plan-tune/SKILL.md) | 规划 | 观察用户决策偏好与提问频率 | 评审中反复遇到低价值提问时 |
| [`port`](https://github.com/garrytan/gstack/blob/main/port/SKILL.md) | 迁移 | 拆分迁移批次并跟踪主干变化 | 长期移植需要持续同步基线时 |
| [`design-consultation`](https://github.com/garrytan/gstack/blob/main/design-consultation/SKILL.md) | 设计 | 调研同类产品，提议并预览整套设计系统 | 项目还没有视觉规范时 |
| [`design-shotgun`](https://github.com/garrytan/gstack/blob/main/design-shotgun/SKILL.md) | 设计 | 生成多版视觉方案并排比较、收集反馈 | 需要快速筛选设计方向时 |
| [`design-taste`](https://github.com/garrytan/gstack/blob/main/design-taste/SKILL.md) | 设计 | 从网页或图片量取设计变量并生成 DESIGN.md | 想把参考样式整理成可复用规范时 |
| [`design-html`](https://github.com/garrytan/gstack/blob/main/design-html/SKILL.md) | 设计 | 根据样稿、计划或描述制作完整 HTML 页面 | 已选定方案，准备落地页面时 |
| [`design-motion`](https://github.com/garrytan/gstack/blob/main/design-motion/SKILL.md) | 设计 | 实现界面动效或导出循环视频与 GIF | 需要交互动效或动态演示时 |
| [`diagram`](https://github.com/garrytan/gstack/blob/main/diagram/SKILL.md) | 文档 | 把文字或 Mermaid 转成可编辑 Excalidraw 图和 SVG | 需要展示流程或架构时 |
| [`document-generate`](https://github.com/garrytan/gstack/blob/main/document-generate/SKILL.md) | 文档 | 从代码生成缺失的项目、模块或功能文档 | 项目缺少基础说明时 |
| [`document-release`](https://github.com/garrytan/gstack/blob/main/document-release/SKILL.md) | 文档 | 对照发布改动查漏并更新文档 | 版本发布后同步使用说明时 |
| [`make-pdf`](https://github.com/garrytan/gstack/blob/main/make-pdf/SKILL.md) | 文档 | 将 Markdown 排版为 PDF | 要交付可打印文档时 |
| [`browse`](https://github.com/garrytan/gstack/blob/main/browse/SKILL.md) | 浏览器 | 操作真实浏览器，点击、截图并读取控制台 | 复现网页交互或查前端错误时 |
| [`open-gstack-browser`](https://github.com/garrytan/gstack/blob/main/open-gstack-browser/SKILL.md) | 浏览器 | 启动内置侧栏的 Chromium | 需要可见的 Agent 浏览器窗口时 |
| [`pair-agent`](https://github.com/garrytan/gstack/blob/main/pair-agent/SKILL.md) | 浏览器 | 将远程 Agent 与本地浏览器配对 | 远程任务需要本地浏览器时 |
| [`setup-browser-cookies`](https://github.com/garrytan/gstack/blob/main/setup-browser-cookies/SKILL.md) | 浏览器 | 导入本人 Chromium 的登录状态 | 在无头环境测试已登录页面时 |
| [`scrape`](https://github.com/garrytan/gstack/blob/main/scrape/SKILL.md) | 浏览器 | 从当前浏览器会话提取网页数据 | 要整理有权访问的页面内容时 |
| [`skillify`](https://github.com/garrytan/gstack/blob/main/skillify/SKILL.md) | 浏览器 | 把最近成功的提取流程保存为浏览器技能 | 同一页面需要反复采集时 |
| [`hackernews-frontpage`](https://github.com/garrytan/gstack/blob/main/browser-skills/hackernews-frontpage/SKILL.md) | 浏览器 | 汇总 Hacker News 首页标题、分数和评论数 | 查看首页热门讨论时 |
| [`digital-twin`](https://github.com/garrytan/gstack/blob/main/digital-twin/SKILL.md) | 测试 | 模拟外部服务及其回调 | 验证支付、邮件或 OAuth 集成时 |
| [`devex-review`](https://github.com/garrytan/gstack/blob/main/devex-review/SKILL.md) | 体验 | 实际走一遍开发者使用流程并记录阻碍 | 工具已可运行，需要验证上手体验时 |
| [`benchmark`](https://github.com/garrytan/gstack/blob/main/benchmark/SKILL.md) | 性能 | 对比网页性能基线与当前测量值 | 怀疑加载速度退化时 |
| [`benchmark-models`](https://github.com/garrytan/gstack/blob/main/benchmark-models/SKILL.md) | 评测 | 比较不同模型执行同一技能的表现 | 为 gstack 选模型时 |
| [`eval-plan`](https://github.com/garrytan/gstack/blob/main/eval-plan/SKILL.md) | 评测 | 按预算执行实验或核查评测设计 | 跑私有实验或公开数据前 |
| [`ubicloud`](https://github.com/garrytan/gstack/blob/main/ubicloud/SKILL.md) | 评测 | 在临时云主机上运行构建、测试或评测 | 需要隔离的远程执行环境时 |
| [`ios-qa`](https://github.com/garrytan/gstack/blob/main/ios-qa/SKILL.md) | iOS | 在真机上验证 SwiftUI 流程 | 测试 iPhone 或 iPad 应用时 |
| [`ios-design-review`](https://github.com/garrytan/gstack/blob/main/ios-design-review/SKILL.md) | iOS | 检查真机上的布局与视觉效果 | 核对移动端设计实现时 |
| [`ios-fix`](https://github.com/garrytan/gstack/blob/main/ios-fix/SKILL.md) | iOS | 复现并修复应用缺陷 | 已有明确的 iOS 故障时 |
| [`ios-sync`](https://github.com/garrytan/gstack/blob/main/ios-sync/SKILL.md) | iOS | 按上游模板重新生成调试桥 | 调试集成落后于模板时 |
| [`ios-clean`](https://github.com/garrytan/gstack/blob/main/ios-clean/SKILL.md) | iOS | 移除 DebugBridge 包及调试接线 | 不再需要真机调试桥时 |
| [`review`](https://github.com/garrytan/gstack/blob/main/review/SKILL.md) | 审查 | 检查本地差异、分支或 PR 中的缺陷 | 改动合入前 |
| [`codex`](https://github.com/garrytan/gstack/blob/main/codex/SKILL.md) | 审查 | 调用 Codex CLI 独立检查方案或实现 | 想获得第二意见时 |
| [`health`](https://github.com/garrytan/gstack/blob/main/health/SKILL.md) | 审查 | 汇总类型、静态检查、测试和死代码指标 | 评估仓库整体质量时 |
| [`ci-audit`](https://github.com/garrytan/gstack/blob/main/ci-audit/SKILL.md) | 审查 | 分析 GitHub Actions 关键路径、缓存和开销 | CI 太慢或成本偏高时 |
| [`test-audit`](https://github.com/garrytan/gstack/blob/main/test-audit/SKILL.md) | 审查 | 找出重复、低价值测试及其专用代码 | 测试套件维护负担过重时 |
| [`deslop-shared-libs`](https://github.com/garrytan/gstack/blob/main/deslop-shared-libs/SKILL.md) | 审查 | 报告近期重复工具函数和共享机会 | 多个模块各写了一套相似逻辑时 |
| [`complexity-killer`](https://github.com/garrytan/gstack/blob/main/complexity-killer/SKILL.md) | 审查 | 按成本和风险排列流程简化项 | CI、钩子或规则过于复杂时 |
| [`build-check`](https://github.com/garrytan/gstack/blob/main/build-check/SKILL.md) | 交付 | 运行交付流程选定的检查与测试 | 开发中想提前验证发布条件时 |
| [`gstack-ship`](https://github.com/garrytan/gstack/blob/main/ship/SKILL.md) | 交付 | 同步基线、测试、更新版本记录并创建或更新 PR（目录 `ship/`） | 分支准备送审时 |
| [`modernize`](https://github.com/garrytan/gstack/blob/main/modernize/SKILL.md) | 交付 | 对齐旧 PR 与当前基线，评估更新、重做或关闭 | 清理搁置已久的 PR 时 |
| [`merge-queue`](https://github.com/garrytan/gstack/blob/main/merge-queue/SKILL.md) | 交付 | 按可合并性和阻塞关系排序 PR | 多个 PR 等待合并时 |
| [`landing-report`](https://github.com/garrytan/gstack/blob/main/landing-report/SKILL.md) | 交付 | 只读展示工作区交付队列 | 查询版本和排队进度时 |
| [`setup-deploy`](https://github.com/garrytan/gstack/blob/main/setup-deploy/SKILL.md) | 部署 | 配置合并后的部署流程 | 首次接入自动部署时 |
| [`land-and-deploy`](https://github.com/garrytan/gstack/blob/main/land-and-deploy/SKILL.md) | 部署 | 合并 PR 并执行部署 | 审核通过、准备上线时 |
| [`canary`](https://github.com/garrytan/gstack/blob/main/canary/SKILL.md) | 部署 | 监测上线后的异常信号 | 新版本刚接收流量时 |
| [`careful`](https://github.com/garrytan/gstack/blob/main/careful/SKILL.md) | 安全 | 对破坏性命令发出警告 | 操作重要环境时 |
| [`freeze`](https://github.com/garrytan/gstack/blob/main/freeze/SKILL.md) | 安全 | 把编辑范围限定在指定目录 | 只允许改动某一模块时 |
| [`unfreeze`](https://github.com/garrytan/gstack/blob/main/unfreeze/SKILL.md) | 安全 | 解除当前目录限制 | 后续任务需要跨目录修改时 |
| [`guard`](https://github.com/garrytan/gstack/blob/main/guard/SKILL.md) | 安全 | 同时启用命令警告和目录限制 | 高风险操作还需限定改动范围时 |
| [`captain`](https://github.com/garrytan/gstack/blob/main/captain/SKILL.md) | 协作 | 在每日预算内分派和管理编码 Agent | 需要持续调度多人并行任务时 |
| [`runaway-stopper`](https://github.com/garrytan/gstack/blob/main/runaway-stopper/SKILL.md) | 协作 | 定位 Capy 团队中持续花钱却无交付的任务 | 成本与产出不匹配时 |
| [`context-save`](https://github.com/garrytan/gstack/blob/main/context-save/SKILL.md) | 上下文 | 保存工作进度和待办 | 中断会话前 |
| [`context-restore`](https://github.com/garrytan/gstack/blob/main/context-restore/SKILL.md) | 上下文 | 载入先前保存的工作状态 | 继续未完成任务时 |
| [`learn`](https://github.com/garrytan/gstack/blob/main/learn/SKILL.md) | 知识 | 管理项目经验和用户偏好 | 查看或修正已记录的经验时 |
| [`setup-gbrain`](https://github.com/garrytan/gstack/blob/main/setup-gbrain/SKILL.md) | 知识 | 初始化知识库并注册 MCP | 首次安装 gbrain 时 |
| [`sync-gbrain`](https://github.com/garrytan/gstack/blob/main/sync-gbrain/SKILL.md) | 知识 | 同步仓库索引和 Agent 检索说明 | 知识库与代码脱节时 |
| [`retro`](https://github.com/garrytan/gstack/blob/main/retro/SKILL.md) | 复盘 | 汇总一周提交、工作模式和质量趋势 | 做工程周复盘时 |
| [`write-skill`](https://github.com/garrytan/gstack/blob/main/write-skill/SKILL.md) | 维护 | 编写或精简技能并检查内容偏移 | 新建技能或压缩冗长指令时 |
| [`gstack-upgrade`](https://github.com/garrytan/gstack/blob/main/gstack-upgrade/SKILL.md) | 维护 | 更新 gstack 安装 | 需要升级工具时 |
| [`gstack-openclaw-office-hours`](https://github.com/garrytan/gstack/blob/main/openclaw/skills/gstack-openclaw-office-hours/SKILL.md) | OpenClaw | 访谈并评估新点子 | 在 OpenClaw 中验证产品方向时 |
| [`gstack-openclaw-ceo-review`](https://github.com/garrytan/gstack/blob/main/openclaw/skills/gstack-openclaw-ceo-review/SKILL.md) | OpenClaw | 从战略角度质疑计划 | 在 OpenClaw 中审定范围时 |
| [`gstack-openclaw-retro`](https://github.com/garrytan/gstack/blob/main/openclaw/skills/gstack-openclaw-retro/SKILL.md) | OpenClaw | 分析历史提交与工程趋势 | 在 OpenClaw 中做周复盘时 |

### [backnotprop/pstack](https://github.com/backnotprop/pstack)

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`setup-pstack`](https://github.com/backnotprop/pstack/blob/main/skills/setup-pstack/SKILL.md) | 配置 | 按角色分配可用模型与推理预算 | 初次安装或调整成本时 |
| [`poteto-help`](https://github.com/backnotprop/pstack/blob/main/skills/poteto-help/SKILL.md) | 导航 | 引导配置并推荐技能、工作流或原则 | 不确定选哪个入口时 |
| [`poteto-mode`](https://github.com/backnotprop/pstack/blob/main/skills/poteto-mode/SKILL.md) | 偏好 | 采用作者的沟通、协作与编码习惯 | 想统一 Agent 工作风格时 |
| [`automate-me`](https://github.com/backnotprop/pstack/blob/main/skills/automate-me/SKILL.md) | 偏好 | 把个人偏好提炼成专属模式技能 | 经常重复交代工作习惯时 |
| [`in-your-own-words`](https://github.com/backnotprop/pstack/blob/main/skills/in-your-own-words/SKILL.md) | 需求 | 让 Agent 用自己的话复述目标与问题 | 开工前确认双方理解一致时 |
| [`reframe`](https://github.com/backnotprop/pstack/blob/main/skills/reframe/SKILL.md) | 需求 | 引入专业术语和相邻领域的概念重新描述问题 | 难以准确表达设计意图时 |
| [`sharpen`](https://github.com/backnotprop/pstack/blob/main/skills/sharpen/SKILL.md) | 需求 | 在不扩大范围的前提下深化并重写提示词 | 请求太泛、缺少深度时 |
| [`figure-it-out`](https://github.com/backnotprop/pstack/blob/main/skills/figure-it-out/SKILL.md) | 规划 | 为复杂任务设计可追溯的执行步骤 | 大型迁移没有现成流程时 |
| [`architect`](https://github.com/backnotprop/pstack/blob/main/skills/architect/SKILL.md) | 设计 | 先勾勒类型、签名和模块，再跟进实现 | 想先定结构再填逻辑时 |
| [`arena`](https://github.com/backnotprop/pstack/blob/main/skills/arena/SKILL.md) | 协作 | 让多方独立解同一题，选出底稿并融合优点 | 存在多种可行实现时 |
| [`swarm`](https://github.com/backnotprop/pstack/blob/main/skills/swarm/SKILL.md) | 协作 | 分派并行任务并汇总为一份报告 | 多个独立方向需要同时推进时 |
| [`show-me-your-work`](https://github.com/backnotprop/pstack/blob/main/skills/show-me-your-work/SKILL.md) | 协作 | 用 TSV 逐条记录决策及依据 | 长时间无人值守后需要复查时 |
| [`interrogate`](https://github.com/backnotprop/pstack/blob/main/skills/interrogate/SKILL.md) | 审查 | 让多方质疑设计或改动，只保留能实测证实的问题 | 想发现常规审查遗漏的风险时 |
| [`blast-radius`](https://github.com/backnotprop/pstack/blob/main/skills/blast-radius/SKILL.md) | 审查 | 追踪差异之外的影响并验证关键安全假设 | 共享逻辑变更准备上线时 |
| [`correct`](https://github.com/backnotprop/pstack/blob/main/skills/correct/SKILL.md) | 纠错 | 把反复出现的错误转成架构、类型或静态检查约束 | 同一问题被多次指出时 |
| [`reflect`](https://github.com/backnotprop/pstack/blob/main/skills/reflect/SKILL.md) | 复盘 | 从本轮会话提取经验并定位应修改的技能 | 要把教训写回现有流程时 |
| [`benchmark-checklist`](https://github.com/backnotprop/pstack/blob/main/skills/benchmark-checklist/SKILL.md) | 性能 | 核验测量条件、限制、误差与可重复性 | 引用性能数字前 |
| [`tdd`](https://github.com/backnotprop/pstack/blob/main/skills/tdd/SKILL.md) | 测试 | 用失败测试驱动实现与回归验证 | 明确要求测试先行时 |
| [`create-verification-skill`](https://github.com/backnotprop/pstack/blob/main/skills/create-verification-skill/SKILL.md) | 验证 | 生成按真实用户路径操作应用的项目技能 | 需要可复用的验收流程时 |
| [`maintain-verification-skill`](https://github.com/backnotprop/pstack/blob/main/skills/maintain-verification-skill/SKILL.md) | 验证 | 对照源码与实际运行更新验收技能和功能地图 | 功能变化导致验收步骤失效时 |
| [`create-formal-verification-skill`](https://github.com/backnotprop/pstack/blob/main/skills/create-formal-verification-skill/SKILL.md) | 验证 | 为高风险逻辑建立项目级形式化验证技能 | 普通测试难以覆盖关键状态时 |
| [`maintain-formal-verification-skill`](https://github.com/backnotprop/pstack/blob/main/skills/maintain-formal-verification-skill/SKILL.md) | 验证 | 追踪已验证代码的变化并同步模型和证明 | 实现已变化，需要重新验证时 |
| [`statechart`](https://github.com/backnotprop/pstack/blob/main/skills/statechart/SKILL.md) | 验证 | 检查 TLA+ 模型或 Lean 4 证明，画出 Mermaid 状态图 | 需要定位错误路径或解释状态转换时 |
| [`typescript-best-practices`](https://github.com/backnotprop/pstack/blob/main/skills/typescript-best-practices/SKILL.md) | 开发 | 约束 TypeScript 的类型设计与实现方式 | 阅读或修改 TS、TSX 文件时 |
| [`make-bot-ui`](https://github.com/backnotprop/pstack/blob/main/skills/make-bot-ui/SKILL.md) | 开发 | 制作通过 Webhook 唤起 Grok Bot 的界面 | 需要自定义控制页或按钮时 |
| [`recall`](https://github.com/backnotprop/pstack/blob/main/skills/recall/SKILL.md) | 上下文 | 从历史对话、当前状态和共享记录重建上下文 | 隔了一段时间重新接手工作时 |
| [`ketchup`](https://github.com/backnotprop/pstack/blob/main/skills/ketchup/SKILL.md) | 上下文 | 简述上次发言后的变化并列出待决事项 | 回到仍在进行的会话时 |
| [`ketchup-video`](https://github.com/backnotprop/pstack/blob/main/skills/ketchup-video/SKILL.md) | 上下文 | 把进展做成带字幕的短视频，另列待决事项 | 想通过演示快速跟进时 |
| [`bro`](https://github.com/backnotprop/pstack/blob/main/skills/bro/SKILL.md) | 沟通 | 用白话重述上一条消息 | 回复术语过多时 |
| [`how`](https://github.com/backnotprop/pstack/blob/main/skills/how/SKILL.md) | 讲解 | 沿代码解释运行机制、位置和职责 | 修改前想看懂实现时 |
| [`why`](https://github.com/backnotprop/pstack/blob/main/skills/why/SKILL.md) | 讲解 | 追溯设计选择、历史原因与权衡 | 想弄清为何这样实现时 |
| [`teach`](https://github.com/backnotprop/pstack/blob/main/skills/teach/SKILL.md) | 讲解 | 结合运行机制与决策原因讲解整项工作 | 需要系统理解一组改动时 |
| [`technical-writing`](https://github.com/backnotprop/pstack/blob/main/skills/technical-writing/SKILL.md) | 写作 | 按读者任务组织技术文档、句子和操作步骤 | 编写教程、指南或参考资料时 |
| [`unslop`](https://github.com/backnotprop/pstack/blob/main/skills/unslop/SKILL.md) | 写作 | 删除套话和机械化表达 | 润色生成文本时 |
| [`no-comments`](https://github.com/backnotprop/pstack/blob/main/skills/no-comments/SKILL.md) | 维护 | 审查冗余注释并把真实约束落实到代码 | 注释重复实现或掩盖约束时 |
| [`no-prose`](https://github.com/backnotprop/pstack/blob/main/skills/no-prose/SKILL.md) | 维护 | 用类型、检查和测试替换可执行的文字规则 | Agent 指令文档不断膨胀时 |
| [`principle-attack-the-premise`](https://github.com/backnotprop/pstack/blob/main/skills/principle-attack-the-premise/SKILL.md) | 工程原则 | 写下并重新检验共同前提 | 多种修法在同一关失败时 |
| [`principle-boundary-discipline`](https://github.com/backnotprop/pstack/blob/main/skills/principle-boundary-discipline/SKILL.md) | 工程原则 | 把校验、错误处理和适配集中在系统边界 | 内部逻辑充斥防御性判断时 |
| [`principle-build-the-lever`](https://github.com/backnotprop/pstack/blob/main/skills/principle-build-the-lever/SKILL.md) | 工程原则 | 先构建能批量执行或验证的工具 | 手工操作难以复现时 |
| [`principle-encode-lessons-in-structure`](https://github.com/backnotprop/pstack/blob/main/skills/principle-encode-lessons-in-structure/SKILL.md) | 工程原则 | 把反复强调的教训变成结构约束 | 同一指令需要写第二次时 |
| [`principle-exhaust-the-design-space`](https://github.com/backnotprop/pstack/blob/main/skills/principle-exhaust-the-design-space/SKILL.md) | 工程原则 | 系统探索多种设计再取舍 | 新交互或架构没有先例时 |
| [`principle-experience-first`](https://github.com/backnotprop/pstack/blob/main/skills/principle-experience-first/SKILL.md) | 工程原则 | 优先评估用户实际体验 | 实现便利与体验冲突时 |
| [`principle-explain-the-number`](https://github.com/backnotprop/pstack/blob/main/skills/principle-explain-the-number/SKILL.md) | 工程原则 | 说明数字的测量方式和因果依据 | 准备依据指标决策时 |
| [`principle-fix-root-causes`](https://github.com/backnotprop/pstack/blob/main/skills/principle-fix-root-causes/SKILL.md) | 工程原则 | 沿症状追到最早出错的位置 | 补丁只消除了表面异常时 |
| [`principle-foundational-thinking`](https://github.com/backnotprop/pstack/blob/main/skills/principle-foundational-thinking/SKILL.md) | 工程原则 | 先选核心类型与数据结构再写逻辑 | 确定实现基础和开发顺序时 |
| [`principle-guard-the-context-window`](https://github.com/backnotprop/pstack/blob/main/skills/principle-guard-the-context-window/SKILL.md) | 工程原则 | 控制长输出、重复读取和任务分发占用 | 上下文即将用尽时 |
| [`principle-laziness-protocol`](https://github.com/backnotprop/pstack/blob/main/skills/principle-laziness-protocol/SKILL.md) | 工程原则 | 衡量抽象、分层和改动量是否必要 | 重构可能引入额外复杂度时 |
| [`principle-make-operations-idempotent`](https://github.com/backnotprop/pstack/blob/main/skills/principle-make-operations-idempotent/SKILL.md) | 工程原则 | 让重复执行得到一致结果 | 命令或任务可能中断重试时 |
| [`principle-migrate-callers-then-delete-legacy-apis`](https://github.com/backnotprop/pstack/blob/main/skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | 工程原则 | 迁完调用方再删除旧接口 | 替换内部 API 时 |
| [`principle-minimize-reader-load`](https://github.com/backnotprop/pstack/blob/main/skills/principle-minimize-reader-load/SKILL.md) | 工程原则 | 缩短从问题到答案的代码追踪路径 | 阅读需要频繁跨层跳转时 |
| [`principle-model-the-domain`](https://github.com/backnotprop/pstack/blob/main/skills/principle-model-the-domain/SKILL.md) | 工程原则 | 显式表达领域状态和约束 | 分支反复判断相同数据形态时 |
| [`principle-never-block-on-the-human`](https://github.com/backnotprop/pstack/blob/main/skills/principle-never-block-on-the-human/SKILL.md) | 工程原则 | 在授权范围内自主推进可逆操作 | 低风险选择导致频繁等待时 |
| [`principle-outcome-oriented-execution`](https://github.com/backnotprop/pstack/blob/main/skills/principle-outcome-oriented-execution/SKILL.md) | 工程原则 | 按目标状态判断迁移是否真正完成 | 分阶段重写容易停在中间态时 |
| [`principle-prove-it-works`](https://github.com/backnotprop/pstack/blob/main/skills/principle-prove-it-works/SKILL.md) | 工程原则 | 运行真实产物验证结果 | 准备宣告完成时 |
| [`principle-redesign-from-first-principles`](https://github.com/backnotprop/pstack/blob/main/skills/principle-redesign-from-first-principles/SKILL.md) | 工程原则 | 从新旧需求重新推导设计 | 新功能难以融入现有结构时 |
| [`principle-separate-before-serializing-shared-state`](https://github.com/backnotprop/pstack/blob/main/skills/principle-separate-before-serializing-shared-state/SKILL.md) | 工程原则 | 先隔离写入目标，再考虑串行化 | 并发任务争用同一状态时 |
| [`principle-sequence-verifiable-units`](https://github.com/backnotprop/pstack/blob/main/skills/principle-sequence-verifiable-units/SKILL.md) | 工程原则 | 把工作排列成可单独验证的批次 | 拆分迁移或提交序列时 |
| [`principle-subtract-before-you-add`](https://github.com/backnotprop/pstack/blob/main/skills/principle-subtract-before-you-add/SKILL.md) | 工程原则 | 先移除死代码和冗余校验 | 准备扩展或重写模块时 |
| [`principle-test-behavior-not-implementation`](https://github.com/backnotprop/pstack/blob/main/skills/principle-test-behavior-not-implementation/SKILL.md) | 工程原则 | 断言调用者可观察到的行为 | 测试经常因内部重构失效时 |
| [`principle-type-system-discipline`](https://github.com/backnotprop/pstack/blob/main/skills/principle-type-system-discipline/SKILL.md) | 工程原则 | 用类型和签名表达有效状态 | 设计或审查静态类型接口时 |
| [`setup-benny`](https://github.com/backnotprop/pstack/blob/main/automations/benny/skills/setup-benny/SKILL.md) | Benny 自动化 | 配置 Slack、工单、仓库、模型与预算 | 安装或重新配置 Benny 时 |
| [`triage-issue-reports`](https://github.com/backnotprop/pstack/blob/main/automations/benny/skills/triage-issue-reports/SKILL.md) | Benny 自动化 | 核查 Slack 报告、去重并分派工单 | 由 Benny 分诊流程调用时 |
| [`reproduce-and-fix-issues`](https://github.com/backnotprop/pstack/blob/main/automations/benny/skills/reproduce-and-fix-issues/SKILL.md) | Benny 自动化 | 复现已分诊问题，验证修复前后差异并提草稿 PR | 由 Benny 复现流程调用时 |

### [dietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`ponytail`](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail/SKILL.md) | 开发 | 切换简化强度，优先复用已有能力、减少新增代码 | 开始任务或调整约束力度时 |
| [`ponytail-review`](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail-review/SKILL.md) | 审查 | 检查当前差异中的缺陷、安全、负载与维护风险 | 提交或合并前 |
| [`ponytail-audit`](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail-audit/SKILL.md) | 审查 | 在整个仓库执行同类检查，按重要性排序 | 想找存量代码中最值得修的问题时 |
| [`ponytail-debt`](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail-debt/SKILL.md) | 技术债 | 把 `shortcut:` 注释汇总为待办清单 | 清点曾经推迟的修复时 |
| [`ponytail-gain`](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail-gain/SKILL.md) | 度量 | 展示基准测试中的代码量、成本和耗时差异 | 评估简化策略的实测效果时 |
| [`ponytail-task-to-pr`](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail-task-to-pr/SKILL.md) | 交付 | 从工单或文字任务创建 GitHub PR 并分轮审查 | 需要从需求一路推进到送审时 |
| [`ponytail-help`](https://github.com/DietrichGebert/ponytail/blob/main/skills/ponytail-help/SKILL.md) | 导航 | 列出命令和用法 | 查询模式或子命令时 |

### [affaan-m/ECC](https://github.com/affaan-m/ECC)

#### 安装与技能管理

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`ecc-guide`](https://github.com/affaan-m/ECC/blob/main/skills/ecc-guide/SKILL.md) | 配置 | 根据仓库内容解答 ECC 用法 | 查询命令、规则或安装方式时 |
| [`ecc-recipes`](https://github.com/affaan-m/ECC/blob/main/skills/ecc-recipes/SKILL.md) | 配置 | 推荐命令组合、执行顺序和停止条件 | 知道目标但不知道流程时 |
| [`agent-sort`](https://github.com/affaan-m/ECC/blob/main/skills/agent-sort/SKILL.md) | 配置 | 按仓库证据区分日常与按需安装项 | 想精简工具集时 |
| [`configure-ecc`](https://github.com/affaan-m/ECC/blob/main/skills/configure-ecc/SKILL.md) | 配置 | 交互式盘点并配置 ECC | 首次安装或调整生效范围时 |
| [`workspace-surface-audit`](https://github.com/affaan-m/ECC/blob/main/skills/workspace-surface-audit/SKILL.md) | 配置 | 检查仓库、插件、连接器和 MCP 配置 | 评估工作区还能接入哪些能力时 |
| [`config-health`](https://github.com/affaan-m/ECC/blob/main/skills/config-health/SKILL.md) | 配置 | 检测配置漂移、过期规则和钩子缺口 | 启动后行为与预期不符时 |
| [`config-gc`](https://github.com/affaan-m/ECC/blob/main/skills/config-gc/SKILL.md) | 配置 | 清理失效配置、记忆与权限 | 长期使用后配置堆积时 |
| [`ecc-tools-cost-audit`](https://github.com/affaan-m/ECC/blob/main/skills/ecc-tools-cost-audit/SKILL.md) | 配置 | 对照用量与账单追查 ECC Tools 消耗 | 配额异常或 PR 激增时 |
| [`ecc-contribution-review`](https://github.com/affaan-m/ECC/blob/main/skills/ecc-contribution-review/SKILL.md) | 配置 | 按 ECC 项目规范审查贡献 | 准备向上游提 PR 时 |
| [`ecc-conventions`](https://github.com/affaan-m/ECC/blob/main/.agents/skills/ecc-conventions/SKILL.md) | 配置 | 说明 ECC 的开发与提交约定 | 在 Devin 等环境修改 ECC 本身时 |
| [`deepseek-harness-setup`](https://github.com/affaan-m/ECC/blob/main/skills/deepseek-harness-setup/SKILL.md) | 配置 | 配置 DeepSeek 的 Agent 运行环境 | 切换模型后需要校验工具调用时 |
| [`nasiko-control-plane`](https://github.com/affaan-m/ECC/blob/main/skills/nasiko-control-plane/SKILL.md) | 配置 | 管理 Nasiko CLI 的安装、状态与版本 | 试用实验性控制工具时 |
| [`repo-scan`](https://github.com/affaan-m/ECC/blob/main/skills/repo-scan/SKILL.md) | 配置 | 从固定提交安装外部 repo-scan 技能 | 准备引入仓库扫描能力时 |
| [`skill-scout`](https://github.com/affaan-m/ECC/blob/main/skills/skill-scout/SKILL.md) | 技能维护 | 检索本地、市场和公开仓库中的技能 | 新写技能前先找现成方案时 |
| [`skill-stocktake`](https://github.com/affaan-m/ECC/blob/main/skills/skill-stocktake/SKILL.md) | 技能维护 | 快速或全面盘点技能和命令质量 | 技能库需要清理时 |
| [`skill-comply`](https://github.com/affaan-m/ECC/blob/main/skills/skill-comply/SKILL.md) | 技能维护 | 用不同强度的提示测试指令遵循度 | 怀疑技能或规则没有生效时 |
| [`skill-host-compat`](https://github.com/affaan-m/ECC/blob/main/skills/skill-host-compat/SKILL.md) | 技能维护 | 检查技能元数据和平台专属语法 | 准备兼容 Codex、Cursor 等宿主时 |
| [`rules-distill`](https://github.com/affaan-m/ECC/blob/main/skills/rules-distill/SKILL.md) | 技能维护 | 提取多个技能共有的原则并更新规则文件 | 多处重复同一要求时 |
| [`hermes-imports`](https://github.com/affaan-m/ECC/blob/main/skills/hermes-imports/SKILL.md) | 技能维护 | 将本地 Hermes 流程脱敏并打包 | 准备公开复用私有工作流时 |
| [`hookify-rules`](https://github.com/affaan-m/ECC/blob/main/skills/hookify-rules/SKILL.md) | 技能维护 | 编写事件触发的 Hookify 规则 | 需要自动阻止或提示某类操作时 |

#### Agent 运行与协作

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`agent-architecture-audit`](https://github.com/affaan-m/ECC/blob/main/skills/agent-architecture-audit/SKILL.md) | 运行环境 | 分层检查 Agent 架构、记忆和工具链 | 应用整体表现下降时 |
| [`agent-harness-construction`](https://github.com/affaan-m/ECC/blob/main/skills/agent-harness-construction/SKILL.md) | 运行环境 | 设计可执行动作、工具定义与观察结果 | 模型频繁选错工具时 |
| [`agent-introspection-debugging`](https://github.com/affaan-m/ECC/blob/main/skills/agent-introspection-debugging/SKILL.md) | 运行环境 | 记录 Agent 失败现场并诊断恢复 | 执行陷入错误循环时 |
| [`agent-runtime-gateway-smoke-test`](https://github.com/affaan-m/ECC/blob/main/skills/agent-runtime-gateway-smoke-test/SKILL.md) | 运行环境 | 验证本地 API、临时网关和沙箱回调 | 联调远程运行环境时 |
| [`agentic-os`](https://github.com/affaan-m/ECC/blob/main/skills/agentic-os/SKILL.md) | 运行环境 | 在 Claude Code 上搭建持久化多 Agent 系统 | 需要长期协作与共享状态时 |
| [`autonomous-agent-harness`](https://github.com/affaan-m/ECC/blob/main/skills/autonomous-agent-harness/SKILL.md) | 运行环境 | 配置持久记忆、定时操作与任务队列 | 希望 Agent 自主处理日常工作时 |
| [`enterprise-agent-ops`](https://github.com/affaan-m/ECC/blob/main/skills/enterprise-agent-ops/SKILL.md) | 运行环境 | 管理长驻 Agent 生命周期与运维控制 | 运行云端 Agent 服务时 |
| [`nanoclaw-repl`](https://github.com/affaan-m/ECC/blob/main/skills/nanoclaw-repl/SKILL.md) | 运行环境 | 操作和扩展支持会话持久化的 NanoClaw | 需要轻量交互式命令环境时 |
| [`dynamic-workflow-mode`](https://github.com/affaan-m/ECC/blob/main/skills/dynamic-workflow-mode/SKILL.md) | 运行环境 | 按任务定制执行环境、评测关卡与复用技能 | 固定流程难以适应任务变化时 |
| [`loop-design-check`](https://github.com/affaan-m/ECC/blob/main/skills/loop-design-check/SKILL.md) | 自动循环 | 检查目标是否可判定及循环失控风险 | 设计自主流程前 |
| [`autonomous-loops`](https://github.com/affaan-m/ECC/blob/main/skills/autonomous-loops/SKILL.md) | 自动循环 | 组织顺序流水线或多 Agent 循环 | 需要自动重复执行多步任务时 |
| [`continuous-agent-loop`](https://github.com/affaan-m/ECC/blob/main/skills/continuous-agent-loop/SKILL.md) | 自动循环 | 为持续运行加入质量检查与恢复机制 | 任务要跨多轮无人值守执行时 |
| [`gan-style-harness`](https://github.com/affaan-m/ECC/blob/main/skills/gan-style-harness/SKILL.md) | 自动循环 | 分离生成者与评价者并循环改进 | 应用需要多轮独立验收时 |
| [`recursive-decision-ledger`](https://github.com/affaan-m/ECC/blob/main/skills/recursive-decision-ledger/SKILL.md) | 自动循环 | 逐轮追加试验和决策记录 | 递归尝试多个方案需要可追溯性时 |
| [`council`](https://github.com/affaan-m/ECC/blob/main/skills/council/SKILL.md) | 协作 | 从四种立场辩论取舍并给出决策 | 多个方案各有优劣时 |
| [`council-multi-model`](https://github.com/affaan-m/ECC/blob/main/skills/council-multi-model/SKILL.md) | 协作 | 为集体决策草案增加外部 Codex 复核 | 高影响决策需要独立意见时 |
| [`ecc-council`](https://github.com/affaan-m/ECC/blob/main/pi/core/skills/ecc-council/SKILL.md) | 协作 | 在 Pi 中组织四方评议 | 使用 Pi 版 ECC 决定是否推进时 |
| [`dev-team`](https://github.com/affaan-m/ECC/blob/main/skills/dev-team/SKILL.md) | 协作 | 模拟产品、架构、开发与测试角色会诊 | 想比较不同角色对同一问题的看法时 |
| [`team-builder`](https://github.com/affaan-m/ECC/blob/main/skills/team-builder/SKILL.md) | 协作 | 发现可用 Agent 并交互选择成员 | 组建专门团队时 |
| [`team-agent-orchestration`](https://github.com/affaan-m/ECC/blob/main/skills/team-agent-orchestration/SKILL.md) | 协作 | 管理负责人、任务看板和分支隔离 | 多个 Agent 共同交付时 |
| [`devfleet`](https://github.com/affaan-m/ECC/blob/main/skills/devfleet/SKILL.md) | 协作 | 通过 DevFleet 在独立工作区派发和监控任务 | 并行实现多个编码任务时 |
| [`dmux-workflows`](https://github.com/affaan-m/ECC/blob/main/skills/dmux-workflows/SKILL.md) | 协作 | 用 dmux 管理并行开发会话 | 需要同时跟进多个终端任务时 |
| [`parallel-execution-optimizer`](https://github.com/affaan-m/ECC/blob/main/skills/parallel-execution-optimizer/SKILL.md) | 协作 | 把任务拆成依赖图并安排并行批次 | 串行读写或检查耗时过长时 |
| [`ralphinho-rfc-pipeline`](https://github.com/affaan-m/ECC/blob/main/skills/ralphinho-rfc-pipeline/SKILL.md) | 协作 | 把 RFC 拆为带验收测试的依赖图 | 多个 Agent 按同一提案开发时 |
| [`santa-method`](https://github.com/affaan-m/ECC/blob/main/skills/santa-method/SKILL.md) | 协作 | 要求两名独立审查者按同一标准通过 | 重要结果交付前 |
| [`prompt-optimizer`](https://github.com/affaan-m/ECC/blob/main/skills/prompt-optimizer/SKILL.md) | 预算与提示 | 补齐提示词上下文并匹配 ECC 工具 | 请求模糊或缺少限制条件时 |
| [`prompt-caching-strategy`](https://github.com/affaan-m/ECC/blob/main/skills/prompt-caching-strategy/SKILL.md) | 预算与提示 | 优化提示词缓存命中率 | 重复调用成本高、延迟大时 |
| [`cost-aware-llm-pipeline`](https://github.com/affaan-m/ECC/blob/main/skills/cost-aware-llm-pipeline/SKILL.md) | 预算与提示 | 按任务难度分配模型并控制重试和预算 | 构建多阶段模型调用流程时 |
| [`cost-tracking`](https://github.com/affaan-m/ECC/blob/main/skills/cost-tracking/SKILL.md) | 预算与提示 | 追踪模型调用用量与成本 | 需要核算 Agent 花费时 |
| [`token-budget-advisor`](https://github.com/affaan-m/ECC/blob/main/skills/token-budget-advisor/SKILL.md) | 预算与提示 | 估算不同回答深度的 Token 用量 | 希望在详细程度和预算间选择时 |
| [`token-card`](https://github.com/affaan-m/ECC/blob/main/skills/token-card/SKILL.md) | 预算与提示 | 从本地会话日志生成用量统计卡 | 在仓库中展示多工具用量时 |
| [`agent-payment-x402`](https://github.com/affaan-m/ECC/blob/main/skills/agent-payment-x402/SKILL.md) | 预算与提示 | 为 Agent 接入带任务预算的 x402 支付 | 需要调用按次计费服务时 |
| [`roundhouse-x402`](https://github.com/affaan-m/ECC/blob/main/skills/roundhouse-x402/SKILL.md) | 预算与提示 | 通过 Roundhouse 查找付费服务和 Agent 身份 | 选择 x402 服务提供方时 |

#### 上下文与文档

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`ck`](https://github.com/affaan-m/ECC/blob/main/skills/ck/SKILL.md) | 记忆 | 用 Context Keeper 保存和恢复项目记忆 | 跨会话继续 Claude Code 工作时 |
| [`unified-memory`](https://github.com/affaan-m/ECC/blob/main/skills/unified-memory/SKILL.md) | 记忆 | 在多种 Agent 间共享本地记忆和交接记录 | 更换工具后继续任务时 |
| [`context-budget`](https://github.com/affaan-m/ECC/blob/main/skills/context-budget/SKILL.md) | 记忆 | 通过宿主原生计量器检查上下文余量 | 担心大量输出挤占窗口时 |
| [`strategic-compact`](https://github.com/affaan-m/ECC/blob/main/skills/strategic-compact/SKILL.md) | 记忆 | 在任务阶段边界压缩上下文 | 长会话进入下一阶段时 |
| [`iterative-retrieval`](https://github.com/affaan-m/ECC/blob/main/skills/iterative-retrieval/SKILL.md) | 记忆 | 逐轮缩小检索范围并补全上下文 | 子任务缺少关键背景时 |
| [`knowledge-ops`](https://github.com/affaan-m/ECC/blob/main/skills/knowledge-ops/SKILL.md) | 记忆 | 管理本地文件、MCP 和向量库中的知识 | 需要跨存储同步或检索时 |
| [`continuous-learning`](https://github.com/affaan-m/ECC/blob/main/skills/continuous-learning/SKILL.md) | 记忆 | 从会话自动提取可复用模式 | 希望积累日常操作经验时 |
| [`continuous-learning-v2`](https://github.com/affaan-m/ECC/blob/main/skills/continuous-learning-v2/SKILL.md) | 记忆 | 用带置信度的行为规则逐步形成技能 | 需要持续学习并区分项目偏好时 |
| [`growth-log`](https://github.com/affaan-m/ECC/blob/main/skills/growth-log/SKILL.md) | 记忆 | 记录根因、可迁移规则与识别信号 | 刚完成一次有复用价值的修复时 |
| [`architecture-decision-records`](https://github.com/affaan-m/ECC/blob/main/skills/architecture-decision-records/SKILL.md) | 文档治理 | 记录架构决策、备选方案和后果 | 重要技术取舍需要留档时 |
| [`context-and-decisions`](https://github.com/affaan-m/ECC/blob/main/skills/context-and-decisions/SKILL.md) | 文档治理 | 区分稳定领域背景和不可逆决策 | 决定哪些内容写入 CONTEXT.md 或 ADR 时 |
| [`docs-governance`](https://github.com/affaan-m/ECC/blob/main/skills/docs-governance/SKILL.md) | 文档治理 | 选择文档治理工具并只读检查现状 | 不清楚从哪类文档开始整理时 |
| [`living-docs-governance`](https://github.com/affaan-m/ECC/blob/main/skills/living-docs-governance/SKILL.md) | 文档治理 | 明确长期文档职责和更新方式 | 文档相互矛盾或经常过期时 |
| [`module-governance`](https://github.com/affaan-m/ECC/blob/main/skills/module-governance/SKILL.md) | 文档治理 | 维护模块指令、领域链接和接口归属 | 新增或调整业务模块时 |
| [`module-regression`](https://github.com/affaan-m/ECC/blob/main/skills/module-regression/SKILL.md) | 文档治理 | 在 REGRESSION.md 登记下游依赖和回归范围 | 跨模块改动容易漏测时 |
| [`codebase-onboarding`](https://github.com/affaan-m/ECC/blob/main/skills/codebase-onboarding/SKILL.md) | 文档治理 | 梳理仓库结构、入口和开发流程 | 首次接手项目时 |
| [`code-tour`](https://github.com/affaan-m/ECC/blob/main/skills/code-tour/SKILL.md) | 文档治理 | 生成带文件与行号的 CodeTour 导览 | 给不同角色讲解源码时 |
| [`brownfield-retrospective`](https://github.com/affaan-m/ECC/blob/main/skills/brownfield-retrospective/SKILL.md) | 文档治理 | 对存量项目补做流程复盘并还原历史决策 | 老系统缺少设计记录时 |
| [`documentation-lookup`](https://github.com/affaan-m/ECC/blob/main/skills/documentation-lookup/SKILL.md) | 文档治理 | 查找库和框架的一手文档 | 需要确认接口用法时 |
| [`search-first`](https://github.com/affaan-m/ECC/blob/main/skills/search-first/SKILL.md) | 文档治理 | 先查现有代码、工具和库 | 准备自行实现通用能力时 |

#### 产品与交付流程

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`product-lens`](https://github.com/affaan-m/ECC/blob/main/skills/product-lens/SKILL.md) | 规划 | 诊断用户问题、价值与产品假设 | 决定是否投入开发时 |
| [`product-capability`](https://github.com/affaan-m/ECC/blob/main/skills/product-capability/SKILL.md) | 规划 | 把产品意图转成能力、约束与实施计划 | 从 PRD 进入技术设计时 |
| [`intent-driven-development`](https://github.com/affaan-m/ECC/blob/main/skills/intent-driven-development/SKILL.md) | 规划 | 把模糊需求写成可验证的验收条件 | 高影响变更需要对齐目标时 |
| [`blueprint`](https://github.com/affaan-m/ECC/blob/main/skills/blueprint/SKILL.md) | 规划 | 将一句目标分解成按 PR 交付的计划 | 大型工作跨会话推进时 |
| [`plan-canvas`](https://github.com/affaan-m/ECC/blob/main/skills/plan-canvas/SKILL.md) | 规划 | 在浏览器中展示计划并收集批注 | 需要逐项反馈和审批时 |
| [`plan-orchestrate`](https://github.com/affaan-m/ECC/blob/main/skills/plan-orchestrate/SKILL.md) | 规划 | 为计划的每一步生成对应 ECC 命令 | 已有计划，需要手动选择执行顺序时 |
| [`story-lifecycle`](https://github.com/affaan-m/ECC/blob/main/skills/story-lifecycle/SKILL.md) | 规划 | 用文件跟踪史诗、用户故事和迭代 | 没有外部项目管理系统时 |
| [`change-impact`](https://github.com/affaan-m/ECC/blob/main/skills/change-impact/SKILL.md) | 规划 | 分析变更影响并对照实际结果 | 修改接口、数据或治理规则时 |
| [`agentic-engineering`](https://github.com/affaan-m/ECC/blob/main/skills/agentic-engineering/SKILL.md) | 规划 | 先定义评测再拆任务、选择模型 | 让 Agent 端到端执行工程工作时 |
| [`ai-first-engineering`](https://github.com/affaan-m/ECC/blob/main/skills/ai-first-engineering/SKILL.md) | 规划 | 设计团队职责、审查和交付规则 | 大部分代码由 Agent 编写时 |
| [`orch-pipeline`](https://github.com/affaan-m/ECC/blob/main/skills/orch-pipeline/SKILL.md) | 开发编排 | 统一调研、计划、测试、审查和提交关卡 | 需要复用 orch 系列底层流程时 |
| [`orch-build-mvp`](https://github.com/affaan-m/ECC/blob/main/skills/orch-build-mvp/SKILL.md) | 开发编排 | 编排最小可用产品的构建 | 项目从零启动时 |
| [`orch-add-feature`](https://github.com/affaan-m/ECC/blob/main/skills/orch-add-feature/SKILL.md) | 开发编排 | 编排新功能的设计、测试与实现 | 给已有系统增加能力时 |
| [`orch-change-feature`](https://github.com/affaan-m/ECC/blob/main/skills/orch-change-feature/SKILL.md) | 开发编排 | 梳理原有行为再编排功能调整 | 现有需求发生变化时 |
| [`orch-fix-defect`](https://github.com/affaan-m/ECC/blob/main/skills/orch-fix-defect/SKILL.md) | 开发编排 | 串联复现、修复和回归验证 | 处理可确认的缺陷时 |
| [`orch-refine-code`](https://github.com/affaan-m/ECC/blob/main/skills/orch-refine-code/SKILL.md) | 开发编排 | 在测试保护下重组代码 | 只改结构不改行为时 |
| [`git-workflow`](https://github.com/affaan-m/ECC/blob/main/skills/git-workflow/SKILL.md) | 协作交付 | 规范分支、提交和合并流程 | 多人协同开发时 |
| [`conventional-commit-review`](https://github.com/affaan-m/ECC/blob/main/skills/conventional-commit-review/SKILL.md) | 协作交付 | 检查暂存差异并拟定规范提交信息 | 准备提交代码时 |
| [`github-ops`](https://github.com/affaan-m/ECC/blob/main/skills/github-ops/SKILL.md) | 协作交付 | 管理 GitHub 仓库、Issue 和 PR | 处理日常仓库事务时 |
| [`issue-review`](https://github.com/affaan-m/ECC/blob/main/skills/issue-review/SKILL.md) | 协作交付 | 对照当前代码核查 GitHub Issue | 判断报告是否成立时 |
| [`jira-integration`](https://github.com/affaan-m/ECC/blob/main/skills/jira-integration/SKILL.md) | 协作交付 | 对接 Jira 工单与开发任务 | 需要同步问题状态时 |
| [`project-flow-ops`](https://github.com/affaan-m/ECC/blob/main/skills/project-flow-ops/SKILL.md) | 协作交付 | 协调公开 GitHub 与内部 Linear 任务 | 工单和 PR 分散在两处时 |
| [`opensource-pipeline`](https://github.com/affaan-m/ECC/blob/main/skills/opensource-pipeline/SKILL.md) | 协作交付 | 分离私有项目、清理敏感信息并打包 | 准备开源发布时 |

#### 设计与前端

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`frontend-design-direction`](https://github.com/affaan-m/ECC/blob/main/skills/frontend-design-direction/SKILL.md) | 界面设计 | 确定页面视觉方向、层次与布局 | 开始制作正式站点或仪表盘时 |
| [`design-system`](https://github.com/affaan-m/ECC/blob/main/skills/design-system/SKILL.md) | 界面设计 | 统一设计变量和组件规范 | 多页面样式不一致时 |
| [`ui-canvas`](https://github.com/affaan-m/ECC/blob/main/skills/ui-canvas/SKILL.md) | 界面设计 | 提供可直接拖动、缩放和改字的浏览器画布 | 需要共同调整界面原型时 |
| [`make-interfaces-feel-better`](https://github.com/affaan-m/ECC/blob/main/skills/make-interfaces-feel-better/SKILL.md) | 界面设计 | 打磨间距、反馈和微交互 | 界面可用但操作不够顺畅时 |
| [`accessibility`](https://github.com/affaan-m/ECC/blob/main/skills/accessibility/SKILL.md) | 界面设计 | 对照 WCAG 检查网页及移动端可访问性 | 跨平台设计或验收时 |
| [`frontend-a11y`](https://github.com/affaan-m/ECC/blob/main/skills/frontend-a11y/SKILL.md) | 界面设计 | 规范语义标签、焦点、键盘与表单提示 | 改进 React 或 Next.js 无障碍体验时 |
| [`motion-foundations`](https://github.com/affaan-m/ECC/blob/main/skills/motion-foundations/SKILL.md) | 界面设计 | 定义动效变量、弹簧参数和降级规则 | 搭建 React 动效基础时 |
| [`motion-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/motion-patterns/SKILL.md) | 界面设计 | 实现弹窗、提示和页面过渡 | 为常见组件添加动画时 |
| [`motion-advanced`](https://github.com/affaan-m/ECC/blob/main/skills/motion-advanced/SKILL.md) | 界面设计 | 处理拖放、手势和路径动画 | 实现复杂交互时 |
| [`i18n-sync`](https://github.com/affaan-m/ECC/blob/main/skills/i18n-sync/SKILL.md) | 界面设计 | 对照源键和术语同步 JSON 翻译 | 新增文案或补齐多语言版本时 |
| [`yoruba-localization-testing`](https://github.com/affaan-m/ECC/blob/main/skills/yoruba-localization-testing/SKILL.md) | 界面设计 | 检查约鲁巴语声调符号、编码和显示 | 验收本地化界面时 |
| [`frontend-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/frontend-patterns/SKILL.md) | Web 开发 | 组织前端组件、状态和数据请求 | 搭建或重构 Web 应用时 |
| [`typescript-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/typescript-patterns/SKILL.md) | Web 开发 | 约束 TypeScript 类型、泛型与边界 | 编写类型安全的业务代码时 |
| [`react-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/react-patterns/SKILL.md) | Web 开发 | 组织 React 组件、Hooks 和状态 | 开发 React 功能时 |
| [`react-performance`](https://github.com/affaan-m/ECC/blob/main/skills/react-performance/SKILL.md) | Web 开发 | 分析渲染、加载与包体开销 | React 页面响应变慢时 |
| [`react-testing`](https://github.com/affaan-m/ECC/blob/main/skills/react-testing/SKILL.md) | Web 开发 | 按用户行为验证 React 组件 | 新增交互或修复界面回归时 |
| [`nextjs-turbopack`](https://github.com/affaan-m/ECC/blob/main/skills/nextjs-turbopack/SKILL.md) | Web 开发 | 配置和排查 Next.js 的 Turbopack 构建 | 开发服务器或打包异常时 |
| [`vue-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/vue-patterns/SKILL.md) | Web 开发 | 组织 Vue 组件和响应式状态 | 使用 Vue 组合式 API 时 |
| [`nuxt4-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/nuxt4-patterns/SKILL.md) | Web 开发 | 处理 Nuxt 4 目录、数据获取和服务端渲染 | 开发全栈 Vue 应用时 |
| [`ui-to-vue`](https://github.com/affaan-m/ECC/blob/main/skills/ui-to-vue/SKILL.md) | Web 开发 | 批量把截图或设计稿转为 Vue 3 组件 | 从视觉稿还原页面时 |
| [`angular-developer`](https://github.com/affaan-m/ECC/blob/main/skills/angular-developer/SKILL.md) | Web 开发 | 设计 Angular 架构并生成组件与服务 | 搭建或扩展 Angular 项目时 |
| [`vite-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/vite-patterns/SKILL.md) | Web 开发 | 配置 Vite 插件和构建流程 | 处理开发与生产构建差异时 |
| [`bun-runtime`](https://github.com/affaan-m/ECC/blob/main/skills/bun-runtime/SKILL.md) | Web 开发 | 使用 Bun 运行、安装依赖和测试 | 采用 Bun 工具链时 |
| [`seo`](https://github.com/affaan-m/ECC/blob/main/skills/seo/SKILL.md) | Web 开发 | 审查页面结构、索引和搜索表现 | 改善自然搜索可见性时 |

#### 移动端与客户端

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`swiftui-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/swiftui-patterns/SKILL.md) | Apple 平台 | 组织 SwiftUI 视图、状态和导航 | 开发 Apple 平台界面时 |
| [`liquid-glass-design`](https://github.com/affaan-m/ECC/blob/main/skills/liquid-glass-design/SKILL.md) | Apple 平台 | 应用 Liquid Glass 材质与交互规范 | 调整系统控件和视觉层次时 |
| [`ios-icon-gen`](https://github.com/affaan-m/ECC/blob/main/skills/ios-icon-gen/SKILL.md) | Apple 平台 | 生成 iOS 应用图标资源 | 准备应用图标或更新品牌时 |
| [`swift-actor-persistence`](https://github.com/affaan-m/ECC/blob/main/skills/swift-actor-persistence/SKILL.md) | Apple 平台 | 用 Swift Actor 隔离文件持久化 | 多任务共享本地数据时 |
| [`swift-concurrency-6-2`](https://github.com/affaan-m/ECC/blob/main/skills/swift-concurrency-6-2/SKILL.md) | Apple 平台 | 处理 Swift 6.2 并发隔离与任务执行 | 迁移并发模型或解决隔离报错时 |
| [`swift-protocol-di-testing`](https://github.com/affaan-m/ECC/blob/main/skills/swift-protocol-di-testing/SKILL.md) | Apple 平台 | 用协议注入依赖并替换测试实现 | Swift 逻辑依赖外部服务时 |
| [`foundation-models-on-device`](https://github.com/affaan-m/ECC/blob/main/skills/foundation-models-on-device/SKILL.md) | Apple 平台 | 集成 Apple 端侧基础模型 | 需要在设备上完成模型推理时 |
| [`android-clean-architecture`](https://github.com/affaan-m/ECC/blob/main/skills/android-clean-architecture/SKILL.md) | 跨平台 | 分离 Android 数据、领域和界面层 | 重整 Android 应用依赖时 |
| [`compose-multiplatform-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/compose-multiplatform-patterns/SKILL.md) | 跨平台 | 组织 Compose 共享界面和平台差异 | 用 Kotlin 跨端复用 UI 时 |
| [`react-native-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/react-native-patterns/SKILL.md) | 跨平台 | 处理 React Native 组件、导航与原生交互 | 开发跨端移动应用时 |
| [`dart-flutter-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/dart-flutter-patterns/SKILL.md) | 跨平台 | 组织 Dart 代码、Flutter 组件与状态 | 实现 Flutter 功能时 |
| [`flutter-dart-code-review`](https://github.com/affaan-m/ECC/blob/main/skills/flutter-dart-code-review/SKILL.md) | 跨平台 | 审查 Flutter 生命周期、性能和 Dart 用法 | 评审移动端 PR 时 |
| [`godot-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/godot-patterns/SKILL.md) | 跨平台 | 组织 Godot 场景、节点和信号 | 实现游戏逻辑时 |
| [`godot-testing`](https://github.com/affaan-m/ECC/blob/main/skills/godot-testing/SKILL.md) | 跨平台 | 验证 Godot 脚本和场景行为 | 防止游戏逻辑回归时 |
| [`generating-python-installer`](https://github.com/affaan-m/ECC/blob/main/skills/generating-python-installer/SKILL.md) | 跨平台 | 编译并精简 Windows 版 Python 安装包 | 面向桌面用户分发程序时 |
| [`windows-desktop-e2e`](https://github.com/affaan-m/ECC/blob/main/skills/windows-desktop-e2e/SKILL.md) | 跨平台 | 通过 UI 自动化验证 Windows 原生程序 | 测试 WPF、Win32 或 Qt 界面时 |

#### 架构与语言

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`coding-standards`](https://github.com/affaan-m/ECC/blob/main/skills/coding-standards/SKILL.md) | 架构 | 统一命名、结构与编码惯例 | 制定通用代码规范时 |
| [`inherit-legacy-style`](https://github.com/affaan-m/ECC/blob/main/skills/inherit-legacy-style/SKILL.md) | 架构 | 从存量代码提取隐式约定 | 老项目需要保持原有风格时 |
| [`hexagonal-architecture`](https://github.com/affaan-m/ECC/blob/main/skills/hexagonal-architecture/SKILL.md) | 架构 | 用端口和适配器隔离领域与外部实现 | 核心逻辑受框架或数据库牵制时 |
| [`backend-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/backend-patterns/SKILL.md) | 架构 | 组织服务层、数据访问与后端接口 | 设计服务端模块时 |
| [`error-handling`](https://github.com/affaan-m/ECC/blob/main/skills/error-handling/SKILL.md) | 架构 | 规范异常传播、恢复与错误反馈 | 失败路径处理不一致时 |
| [`contract-first`](https://github.com/affaan-m/ECC/blob/main/skills/contract-first/SKILL.md) | 架构 | 以可自动检查的契约对齐接口 | 前后端或多个服务并行开发时 |
| [`api-design`](https://github.com/affaan-m/ECC/blob/main/skills/api-design/SKILL.md) | 架构 | 设计 REST 资源、分页、状态码与版本 | 定义对外 API 时 |
| [`api-connector-builder`](https://github.com/affaan-m/ECC/blob/main/skills/api-connector-builder/SKILL.md) | 架构 | 按现有接入方式添加连接器 | 扩展第三方服务提供商时 |
| [`mcp-server-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/mcp-server-patterns/SKILL.md) | 架构 | 设计 MCP 服务、工具与参数校验 | 向 Agent 暴露新能力时 |
| [`mailtrap-email-integration`](https://github.com/affaan-m/ECC/blob/main/skills/mailtrap-email-integration/SKILL.md) | 架构 | 对接 Mailtrap 并验证邮件收发 | 调试事务邮件时 |
| [`leanrea`](https://github.com/affaan-m/ECC/blob/main/skills/leanrea/SKILL.md) | 架构 | 在本地检查已发布软件的包结构和格式 | 分析授权样本的兼容问题时 |
| [`cpp-coding-standards`](https://github.com/affaan-m/ECC/blob/main/skills/cpp-coding-standards/SKILL.md) | 语言与测试 | 按现代 C++ 规范管理资源和接口 | 编写或评审 C++ 代码时 |
| [`cpp-testing`](https://github.com/affaan-m/ECC/blob/main/skills/cpp-testing/SKILL.md) | 语言与测试 | 组织 C++ 测试、覆盖率和诊断 | 排查原生代码回归时 |
| [`golang-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/golang-patterns/SKILL.md) | 语言与测试 | 采用 Go 惯用的接口、错误和并发模式 | 编写 Go 服务时 |
| [`golang-testing`](https://github.com/affaan-m/ECC/blob/main/skills/golang-testing/SKILL.md) | 语言与测试 | 组织 Go 表驱动测试、基准和模糊测试 | 验证 Go 行为与性能时 |
| [`rust-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/rust-patterns/SKILL.md) | 语言与测试 | 处理 Rust 所有权、错误和接口设计 | 实现 Rust 模块时 |
| [`rust-testing`](https://github.com/affaan-m/ECC/blob/main/skills/rust-testing/SKILL.md) | 语言与测试 | 组织 Rust 单元、集成与文档测试 | 验证 crate 的公开行为时 |
| [`python-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/python-patterns/SKILL.md) | 语言与测试 | 运用 Python 惯用写法和类型标注 | 编写可维护的 Python 模块时 |
| [`python-testing`](https://github.com/affaan-m/ECC/blob/main/skills/python-testing/SKILL.md) | 语言与测试 | 使用 pytest 夹具、参数化与替身 | 为 Python 功能补测试时 |
| [`perl-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/perl-patterns/SKILL.md) | 语言与测试 | 采用现代 Perl 编码惯例 | 维护 Perl 脚本或模块时 |
| [`perl-security`](https://github.com/affaan-m/ECC/blob/main/skills/perl-security/SKILL.md) | 语言与测试 | 检查 Perl 输入、进程调用与数据库操作 | 脚本处理外部数据时 |
| [`perl-testing`](https://github.com/affaan-m/ECC/blob/main/skills/perl-testing/SKILL.md) | 语言与测试 | 使用 Test2、Test::More 和 prove | 构建 Perl 回归套件时 |
| [`dotnet-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/dotnet-patterns/SKILL.md) | 语言与测试 | 组织 .NET 服务、依赖注入和数据访问 | 构建 .NET 应用时 |
| [`csharp-testing`](https://github.com/affaan-m/ECC/blob/main/skills/csharp-testing/SKILL.md) | 语言与测试 | 编写 C# 自动化测试并隔离依赖 | 验证 .NET 业务逻辑时 |
| [`fsharp-testing`](https://github.com/affaan-m/ECC/blob/main/skills/fsharp-testing/SKILL.md) | 语言与测试 | 组织 F# 测试与性质验证 | 检查函数和领域不变量时 |
| [`java-coding-standards`](https://github.com/affaan-m/ECC/blob/main/skills/java-coding-standards/SKILL.md) | 语言与测试 | 规范 Java 类型、异常与项目结构 | 编写或审查 Java 代码时 |
| [`kotlin-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/kotlin-patterns/SKILL.md) | 语言与测试 | 应用 Kotlin 类型安全和惯用表达 | 开发 Kotlin 模块时 |
| [`kotlin-coroutines-flows`](https://github.com/affaan-m/ECC/blob/main/skills/kotlin-coroutines-flows/SKILL.md) | 语言与测试 | 管理协程作用域、取消和 Flow | 处理异步数据流时 |
| [`kotlin-exposed-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/kotlin-exposed-patterns/SKILL.md) | 语言与测试 | 用 Exposed 定义表、查询与事务 | Kotlin 接入关系数据库时 |
| [`kotlin-ktor-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/kotlin-ktor-patterns/SKILL.md) | 语言与测试 | 组织 Ktor 路由、插件和服务 | 构建 Kotlin HTTP 接口时 |
| [`kotlin-testing`](https://github.com/affaan-m/ECC/blob/main/skills/kotlin-testing/SKILL.md) | 语言与测试 | 设计 Kotlin 单元和协程测试 | 验证同步或异步逻辑时 |

#### 后端框架

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`fastapi-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/fastapi-patterns/SKILL.md) | Python 与 Node.js | 组织 FastAPI 路由、依赖和数据校验 | 开发 Python 异步 API 时 |
| [`django-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/django-patterns/SKILL.md) | Python 与 Node.js | 设计 Django 模型、视图和查询 | 实现 Django 业务功能时 |
| [`django-celery`](https://github.com/affaan-m/ECC/blob/main/skills/django-celery/SKILL.md) | Python 与 Node.js | 管理 Celery 任务、重试和调度 | Django 需要后台作业时 |
| [`django-security`](https://github.com/affaan-m/ECC/blob/main/skills/django-security/SKILL.md) | Python 与 Node.js | 检查 Django 权限、输入与安全配置 | 处理认证或用户数据时 |
| [`django-tdd`](https://github.com/affaan-m/ECC/blob/main/skills/django-tdd/SKILL.md) | Python 与 Node.js | 以测试驱动 Django 模型和接口开发 | 新增行为或修复缺陷时 |
| [`django-verification`](https://github.com/affaan-m/ECC/blob/main/skills/django-verification/SKILL.md) | Python 与 Node.js | 检查 Django 环境、迁移、静态分析和测试 | 合并 Django 变更前 |
| [`nestjs-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/nestjs-patterns/SKILL.md) | Python 与 Node.js | 设计 NestJS 模块、控制器和依赖注入 | 开发 Node.js 后端时 |
| [`laravel-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/laravel-patterns/SKILL.md) | PHP 与 Ruby | 组织 Laravel 控制器、模型和服务 | 开发 PHP 业务功能时 |
| [`laravel-plugin-discovery`](https://github.com/affaan-m/ECC/blob/main/skills/laravel-plugin-discovery/SKILL.md) | PHP 与 Ruby | 通过 LaraPlugins 检索和评估扩展 | 为 Laravel 选择包时 |
| [`laravel-security`](https://github.com/affaan-m/ECC/blob/main/skills/laravel-security/SKILL.md) | PHP 与 Ruby | 核查 Laravel 授权、校验和请求防护 | 修改敏感接口时 |
| [`laravel-tdd`](https://github.com/affaan-m/ECC/blob/main/skills/laravel-tdd/SKILL.md) | PHP 与 Ruby | 先写 Laravel 功能或单元测试 | 按 TDD 开发 PHP 功能时 |
| [`laravel-verification`](https://github.com/affaan-m/ECC/blob/main/skills/laravel-verification/SKILL.md) | PHP 与 Ruby | 检查 Laravel 构建、分析与测试结果 | 发布 Laravel 变更前 |
| [`rails-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/rails-patterns/SKILL.md) | PHP 与 Ruby | 组织 Rails 控制器、模型和目录 | 维护 Ruby Web 应用时 |
| [`rails-security`](https://github.com/affaan-m/ECC/blob/main/skills/rails-security/SKILL.md) | PHP 与 Ruby | 检查 Rails 认证、授权和生产配置 | 应用准备对外开放时 |
| [`springboot-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/springboot-patterns/SKILL.md) | Java 框架 | 设计 Spring Boot 分层服务与 API | 构建 Java 服务时 |
| [`springboot-security`](https://github.com/affaan-m/ECC/blob/main/skills/springboot-security/SKILL.md) | Java 框架 | 配置 Spring Security 认证授权 | 保护 Spring 接口时 |
| [`springboot-tdd`](https://github.com/affaan-m/ECC/blob/main/skills/springboot-tdd/SKILL.md) | Java 框架 | 用 JUnit 和 Mockito 驱动实现 | 测试 Spring 服务或控制器时 |
| [`springboot-verification`](https://github.com/affaan-m/ECC/blob/main/skills/springboot-verification/SKILL.md) | Java 框架 | 汇总 Spring Boot 构建、覆盖率与安全检查 | 提交 Spring 项目前 |
| [`quarkus-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/quarkus-patterns/SKILL.md) | Java 框架 | 组织 Quarkus 服务、消息和数据访问 | 开发 Quarkus 应用时 |
| [`quarkus-security`](https://github.com/affaan-m/ECC/blob/main/skills/quarkus-security/SKILL.md) | Java 框架 | 配置 Quarkus 身份认证与角色权限 | 接入 JWT 或 OIDC 时 |
| [`quarkus-tdd`](https://github.com/affaan-m/ECC/blob/main/skills/quarkus-tdd/SKILL.md) | Java 框架 | 测试 Quarkus 接口、服务和消息链路 | 按测试驱动方式实现需求时 |
| [`quarkus-verification`](https://github.com/affaan-m/ECC/blob/main/skills/quarkus-verification/SKILL.md) | Java 框架 | 运行 Quarkus 构建、静态检查与覆盖率验证 | 准备合并或发布时 |
| [`tinystruct-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/tinystruct-patterns/SKILL.md) | Java 框架 | 指导 tinystruct 项目结构和功能实现 | 使用或维护 tinystruct 时 |

#### 数据与机器学习

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`database-migrations`](https://github.com/affaan-m/ECC/blob/main/skills/database-migrations/SKILL.md) | 数据存储 | 规划表结构、数据回填与回滚 | 数据库升级必须兼容线上流量时 |
| [`postgres-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/postgres-patterns/SKILL.md) | 数据存储 | 优化 PostgreSQL 表结构、索引和查询 | 排查慢查询或设计新表时 |
| [`mysql-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/mysql-patterns/SKILL.md) | 数据存储 | 设计 MySQL 索引、事务和查询 | 处理锁竞争或性能问题时 |
| [`clickhouse-io`](https://github.com/affaan-m/ECC/blob/main/skills/clickhouse-io/SKILL.md) | 数据存储 | 组织 ClickHouse 分析表与聚合查询 | 处理高吞吐分析负载时 |
| [`redis-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/redis-patterns/SKILL.md) | 数据存储 | 选择 Redis 数据结构、过期与缓存策略 | 实现缓存或共享状态时 |
| [`jpa-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/jpa-patterns/SKILL.md) | 数据存储 | 设计 JPA 实体关系与事务 | 优化 Java 持久化访问时 |
| [`mybatis-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/mybatis-patterns/SKILL.md) | 数据存储 | 管理 MyBatis 映射、SQL 与参数绑定 | 维护 Java 数据访问层时 |
| [`prisma-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/prisma-patterns/SKILL.md) | 数据存储 | 组织 Prisma 模型、迁移和查询 | 在 TypeScript 中操作数据库时 |
| [`content-hash-cache-pattern`](https://github.com/affaan-m/ECC/blob/main/skills/content-hash-cache-pattern/SKILL.md) | 数据存储 | 按文件内容哈希缓存处理结果 | 重复解析大文件成本过高时 |
| [`data-throughput-accelerator`](https://github.com/affaan-m/ECC/blob/main/skills/data-throughput-accelerator/SKILL.md) | 数据存储 | 隔离数据搬运瓶颈并核对行数与时间戳 | 导入、回填或同步太慢时 |
| [`data-scraper-agent`](https://github.com/affaan-m/ECC/blob/main/skills/data-scraper-agent/SKILL.md) | 数据存储 | 构建公开数据自动采集任务 | 定期整理多来源信息时 |
| [`regex-vs-llm-structured-text`](https://github.com/affaan-m/ECC/blob/main/skills/regex-vs-llm-structured-text/SKILL.md) | 数据存储 | 比较规则解析与模型提取方案 | 从半结构化文本提取字段时 |
| [`metric-reconciliation`](https://github.com/affaan-m/ECC/blob/main/skills/metric-reconciliation/SKILL.md) | 数据存储 | 对照数据口径找出指标差异 | 两份报表数字冲突时 |
| [`ml-adoption-playbook`](https://github.com/affaan-m/ECC/blob/main/skills/ml-adoption-playbook/SKILL.md) | 机器学习 | 规划如何在非机器学习项目中引入模型 | 首次用算法替代部分业务规则时 |
| [`mle-workflow`](https://github.com/affaan-m/ECC/blob/main/skills/mle-workflow/SKILL.md) | 机器学习 | 规范数据契约、训练、评估与部署 | 把实验模型投入生产时 |
| [`pytorch-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/pytorch-patterns/SKILL.md) | 机器学习 | 组织 PyTorch 模型、训练和调试 | 开发深度学习任务时 |
| [`recsys-pipeline-architect`](https://github.com/affaan-m/ECC/blob/main/skills/recsys-pipeline-architect/SKILL.md) | 机器学习 | 设计推荐系统的数据、召回与排序流程 | 搭建个性化推荐服务时 |
| [`bengali-nlp`](https://github.com/affaan-m/ECC/blob/main/skills/bengali-nlp/SKILL.md) | 机器学习 | 处理孟加拉语文本和语言特性 | 构建孟加拉语 NLP 应用时 |
| [`ito-compute`](https://github.com/affaan-m/ECC/blob/main/skills/ito-compute/SKILL.md) | 机器学习 | 查询 Itô GPU 库存、询价与采购状态 | 安排算力资源时 |
| [`ito-inference`](https://github.com/affaan-m/ECC/blob/main/skills/ito-inference/SKILL.md) | 机器学习 | 核查已预订算力的推理服务可用性 | 准备托管模型时 |
| [`ito-training`](https://github.com/affaan-m/ECC/blob/main/skills/ito-training/SKILL.md) | 机器学习 | 核查已预订算力的训练能力 | 准备交接训练任务时 |

#### 测试、评测与安全

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`tdd-workflow`](https://github.com/affaan-m/ECC/blob/main/skills/tdd-workflow/SKILL.md) | 质量保障 | 先确认失败测试，再最小实现并重构 | 用 TDD 开发功能或修复缺陷时 |
| [`test-collaboration`](https://github.com/affaan-m/ECC/blob/main/skills/test-collaboration/SKILL.md) | 质量保障 | 关联需求、风险、缺陷、契约与测试资产 | 盘点覆盖范围和缺口时 |
| [`ai-regression-testing`](https://github.com/affaan-m/ECC/blob/main/skills/ai-regression-testing/SKILL.md) | 质量保障 | 设计沙箱接口测试与自动回归 | 防止 AI 辅助改动破坏既有行为时 |
| [`e2e-testing`](https://github.com/affaan-m/ECC/blob/main/skills/e2e-testing/SKILL.md) | 质量保障 | 用 Playwright 编写和维护端到端测试 | 自动验证关键用户旅程时 |
| [`click-path-audit`](https://github.com/affaan-m/ECC/blob/main/skills/click-path-audit/SKILL.md) | 质量保障 | 沿点击路径检查完整状态变化 | 单个函数正常但界面操作失败时 |
| [`browser-qa`](https://github.com/affaan-m/ECC/blob/main/skills/browser-qa/SKILL.md) | 质量保障 | 通过浏览器自动化检查已部署界面 | 上线后验证用户流程时 |
| [`codehealth-mcp`](https://github.com/affaan-m/ECC/blob/main/skills/codehealth-mcp/SKILL.md) | 质量保障 | 通过 CodeScene MCP 比较结构健康度 | 评估改动是否增加维护负担时 |
| [`plankton-code-quality`](https://github.com/affaan-m/ECC/blob/main/skills/plankton-code-quality/SKILL.md) | 质量保障 | 用 Plankton 在文件写入时格式化、检查和修复 | 希望即时执行质量规则时 |
| [`verification-loop`](https://github.com/affaan-m/ECC/blob/main/skills/verification-loop/SKILL.md) | 质量保障 | 运行项目指定的构建、类型、测试和差异检查 | 提交前全面验证时 |
| [`delivery-gate`](https://github.com/affaan-m/ECC/blob/main/skills/delivery-gate/SKILL.md) | 质量保障 | 用停止钩子强制检查质量和经验记录 | Agent 容易过早结束任务时 |
| [`agent-eval`](https://github.com/affaan-m/ECC/blob/main/skills/agent-eval/SKILL.md) | 评测 | 比较编码 Agent 的通过率、成本与耗时 | 用自定义任务选工具时 |
| [`agent-self-evaluation`](https://github.com/affaan-m/ECC/blob/main/skills/agent-self-evaluation/SKILL.md) | 评测 | 从准确性、完整性等五个维度自评 | 复杂任务完成后自查时 |
| [`eval-harness`](https://github.com/affaan-m/ECC/blob/main/skills/eval-harness/SKILL.md) | 评测 | 先定义能力和回归评测再开发 | 需要量化 Agent 任务成效时 |
| [`benchmark`](https://github.com/affaan-m/ECC/blob/main/skills/benchmark/SKILL.md) | 评测 | 建立网页和 API 性能基线 | 检查速度是否退化时 |
| [`benchmark-optimization-loop`](https://github.com/affaan-m/ECC/blob/main/skills/benchmark-optimization-loop/SKILL.md) | 评测 | 按约束逐次测试单个优化假设 | 需要用可复现实验选出最佳方案时 |
| [`latency-critical-systems`](https://github.com/affaan-m/ECC/blob/main/skills/latency-critical-systems/SKILL.md) | 评测 | 定位并验证实时链路延迟 | 流式服务或实时看板响应不稳定时 |
| [`agent-security-hardening`](https://github.com/affaan-m/ECC/blob/main/skills/agent-security-hardening/SKILL.md) | 安全 | 收紧工具权限与不可信输入处理 | Agent 能操作文件或调用外部工具时 |
| [`gateguard`](https://github.com/affaan-m/ECC/blob/main/skills/gateguard/SKILL.md) | 安全 | 用工具调用前置钩子要求先核实事实 | Agent 未查证就尝试修改时 |
| [`safety-guard`](https://github.com/affaan-m/ECC/blob/main/skills/safety-guard/SKILL.md) | 安全 | 拦截危险命令或限制编辑目录 | 重要工作区需要操作保护时 |
| [`mcp-dependency-review`](https://github.com/affaan-m/ECC/blob/main/skills/mcp-dependency-review/SKILL.md) | 安全 | 静态检查 MCP 依赖引用是否固定 | 批准配置或接入 CI 前 |
| [`security-review`](https://github.com/affaan-m/ECC/blob/main/skills/security-review/SKILL.md) | 安全 | 审查输入、认证、密钥和 API 防护 | 变更涉及敏感数据或权限时 |
| [`security-scan`](https://github.com/affaan-m/ECC/blob/main/skills/security-scan/SKILL.md) | 安全 | 扫描 Claude Code 配置风险 | 检查本地规则、权限与注入隐患时 |
| [`security-bounty-hunter`](https://github.com/affaan-m/ECC/blob/main/skills/security-bounty-hunter/SKILL.md) | 安全 | 评估安全问题是否符合漏洞奖励报告标准 | 整理授权项目的安全发现时 |
| [`web-perimeter-owasp-2025-audit`](https://github.com/affaan-m/ECC/blob/main/skills/web-perimeter-owasp-2025-audit/SKILL.md) | 安全 | 按 OWASP 分类整理网站外围被动审计结果 | 复核自有站点的公开配置时 |

#### 基础设施与网络

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`terminal-opener`](https://github.com/affaan-m/ECC/blob/main/skills/terminal-opener/SKILL.md) | 运维 | 用参数列表在可见终端启动程序 | 需要交互窗口或预览启动命令时 |
| [`terminal-ops`](https://github.com/affaan-m/ECC/blob/main/skills/terminal-ops/SKILL.md) | 运维 | 执行仓库命令并记录验证证据 | 排查 CI 或复现本地运行结果时 |
| [`automation-audit-ops`](https://github.com/affaan-m/ECC/blob/main/skills/automation-audit-ops/SKILL.md) | 运维 | 盘点任务、钩子和连接器的职责重叠 | 自动化重复触发时 |
| [`flox-environments`](https://github.com/affaan-m/ECC/blob/main/skills/flox-environments/SKILL.md) | 运维 | 以 Flox 声明可复现的开发环境 | 统一 macOS 与 Linux 工具链时 |
| [`docker-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/docker-patterns/SKILL.md) | 运维 | 规范 Docker 镜像、网络和 Compose 配置 | 容器化本地服务时 |
| [`platform-factory`](https://github.com/affaan-m/ECC/blob/main/skills/platform-factory/SKILL.md) | 运维 | 从可执行文件构建可追溯 OCI 镜像与物料清单 | 需要可验证的发布产物时 |
| [`kubernetes-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/kubernetes-patterns/SKILL.md) | 运维 | 设计 Kubernetes 工作负载与资源配置 | 部署集群服务时 |
| [`terraform-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/terraform-patterns/SKILL.md) | 运维 | 组织 Terraform 模块、状态和变更计划 | 以代码管理基础设施时 |
| [`uncloud`](https://github.com/affaan-m/ECC/blob/main/skills/uncloud/SKILL.md) | 运维 | 管理 Uncloud 服务及 Caddy 入口 | 维护自托管集群路由时 |
| [`deployment-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/deployment-patterns/SKILL.md) | 运维 | 规划部署、健康检查与回滚 | 搭建发布流水线时 |
| [`production-audit`](https://github.com/affaan-m/ECC/blob/main/skills/production-audit/SKILL.md) | 运维 | 根据本地证据评估生产就绪程度 | 上线前检查可能的故障点时 |
| [`canary-watch`](https://github.com/affaan-m/ECC/blob/main/skills/canary-watch/SKILL.md) | 运维 | 监测线上端点、事件流、静态资源和控制台 | 发布后发现异常信号时 |
| [`dashboard-builder`](https://github.com/affaan-m/ECC/blob/main/skills/dashboard-builder/SKILL.md) | 运维 | 用 Grafana 或 SigNoz 构建监控看板 | 把指标转成可定位故障的视图时 |
| [`cisco-ios-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/cisco-ios-patterns/SKILL.md) | 网络 | 整理 Cisco IOS 设备配置与运维模式 | 维护路由器或交换机时 |
| [`netmiko-ssh-automation`](https://github.com/affaan-m/ECC/blob/main/skills/netmiko-ssh-automation/SKILL.md) | 网络 | 用 Netmiko 管理设备 SSH 自动化 | 批量执行授权网络运维时 |
| [`network-bgp-diagnostics`](https://github.com/affaan-m/ECC/blob/main/skills/network-bgp-diagnostics/SKILL.md) | 网络 | 核查 BGP 邻居、路由交换和策略 | 路由缺失或邻居状态异常时 |
| [`network-config-validation`](https://github.com/affaan-m/ECC/blob/main/skills/network-config-validation/SKILL.md) | 网络 | 检查网络配置冲突和高风险变更 | 下发设备配置前 |
| [`network-interface-health`](https://github.com/affaan-m/ECC/blob/main/skills/network-interface-health/SKILL.md) | 网络 | 分析端口错误、丢包和协商状态 | 链路抖动或吞吐异常时 |
| [`homelab-network-setup`](https://github.com/affaan-m/ECC/blob/main/skills/homelab-network-setup/SKILL.md) | 网络 | 规划家庭网络拓扑、地址和设备 | 从零搭建家庭实验室时 |
| [`homelab-network-readiness`](https://github.com/affaan-m/ECC/blob/main/skills/homelab-network-readiness/SKILL.md) | 网络 | 评估分区、DNS 与远程访问前提 | 改造现有家庭网络前 |
| [`homelab-pihole-dns`](https://github.com/affaan-m/ECC/blob/main/skills/homelab-pihole-dns/SKILL.md) | 网络 | 配置 Pi-hole 过滤与本地 DNS | 需要统一域名解析或排障时 |
| [`homelab-vlan-segmentation`](https://github.com/affaan-m/ECC/blob/main/skills/homelab-vlan-segmentation/SKILL.md) | 网络 | 用 VLAN 分隔访客、设备和服务器 | 需要限制不同网段互访时 |
| [`homelab-wireguard-vpn`](https://github.com/affaan-m/ECC/blob/main/skills/homelab-wireguard-vpn/SKILL.md) | 网络 | 配置 WireGuard 对端和路由 | 需要远程访问家庭网络时 |

#### 调研与科研

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`research-ops`](https://github.com/affaan-m/ECC/blob/main/skills/research-ops/SKILL.md) | 调研 | 结合公开证据和本地背景核实现状 | 需要近期事实、比较或建议时 |
| [`deep-research`](https://github.com/affaan-m/ECC/blob/main/skills/deep-research/SKILL.md) | 调研 | 汇总多来源材料并附引用 | 复杂问题需要深入调查时 |
| [`exa-search`](https://github.com/affaan-m/ECC/blob/main/skills/exa-search/SKILL.md) | 调研 | 使用 Exa 检索网页与相关内容 | 按语义查找资料时 |
| [`osint-investigation`](https://github.com/affaan-m/ECC/blob/main/skills/osint-investigation/SKILL.md) | 调研 | 交叉核对分散的公开信息 | 需要验证公开线索的可信度时 |
| [`market-research`](https://github.com/affaan-m/ECC/blob/main/skills/market-research/SKILL.md) | 调研 | 分析市场规模、客户和竞争环境 | 评估商业机会时 |
| [`competitive-platform-analysis`](https://github.com/affaan-m/ECC/blob/main/skills/competitive-platform-analysis/SKILL.md) | 调研 | 识别、归类并筛选竞品 | 尚未确定比较对象时 |
| [`benchmark-methodology`](https://github.com/affaan-m/ECC/blob/main/skills/benchmark-methodology/SKILL.md) | 调研 | 按加权维度给竞品评分并形成档案 | 需要统一比较口径时 |
| [`competitive-report-structure`](https://github.com/affaan-m/ECC/blob/main/skills/competitive-report-structure/SKILL.md) | 调研 | 将竞品评分和格局整理为决策报告 | 完成竞品分析后汇报时 |
| [`scientific-db-openalex-database`](https://github.com/affaan-m/ECC/blob/main/skills/scientific-db-openalex-database/SKILL.md) | 科研 | 通过 OpenAlex 查询论文、作者和引用 | 跨学科检索文献时 |
| [`scientific-db-pubmed-database`](https://github.com/affaan-m/ECC/blob/main/skills/scientific-db-pubmed-database/SKILL.md) | 科研 | 通过 PubMed 查找医学论文和引文 | 核对 PMID 或医学文献来源时 |
| [`scientific-db-uspto-database`](https://github.com/affaan-m/ECC/blob/main/skills/scientific-db-uspto-database/SKILL.md) | 科研 | 查询 USPTO 专利和商标公开记录 | 核对知识产权资料时 |
| [`scientific-pkg-gget`](https://github.com/affaan-m/ECC/blob/main/skills/scientific-pkg-gget/SKILL.md) | 科研 | 通过 gget 查询公共基因组数据库 | 需要核对公开注释记录时 |
| [`scientific-thinking-literature-review`](https://github.com/affaan-m/ECC/blob/main/skills/scientific-thinking-literature-review/SKILL.md) | 科研 | 组织文献检索、筛选与证据综合 | 撰写系统性综述时 |
| [`scientific-thinking-scholar-evaluation`](https://github.com/affaan-m/ECC/blob/main/skills/scientific-thinking-scholar-evaluation/SKILL.md) | 科研 | 评估研究方法、引用和论据质量 | 审阅论文或研究提案时 |

#### 品牌、内容与媒体

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`brand-discovery`](https://github.com/affaan-m/ECC/blob/main/skills/brand-discovery/SKILL.md) | 品牌与传播 | 分轮访谈品牌定位、受众与个性 | 建立品牌身份时 |
| [`brand-voice`](https://github.com/affaan-m/ECC/blob/main/skills/brand-voice/SKILL.md) | 品牌与传播 | 从真实样稿提炼用词和语气 | 多作者需要统一文风时 |
| [`article-writing`](https://github.com/affaan-m/ECC/blob/main/skills/article-writing/SKILL.md) | 品牌与传播 | 将材料组织成长篇文章 | 撰写教程、博客或通讯时 |
| [`content-engine`](https://github.com/affaan-m/ECC/blob/main/skills/content-engine/SKILL.md) | 品牌与传播 | 将核心素材改编为多种内容形式 | 持续策划跨渠道内容时 |
| [`marketing-campaign`](https://github.com/affaan-m/ECC/blob/main/skills/marketing-campaign/SKILL.md) | 品牌与传播 | 规划营销活动、渠道与执行节奏 | 准备产品推广时 |
| [`crosspost`](https://github.com/affaan-m/ECC/blob/main/skills/crosspost/SKILL.md) | 品牌与传播 | 按各平台习惯改写同一内容 | 跨社交平台分发时 |
| [`social-publisher`](https://github.com/affaan-m/ECC/blob/main/skills/social-publisher/SKILL.md) | 品牌与传播 | 通过 SocialClaw 排程和发布帖子 | 统一管理发布时间时 |
| [`x-api`](https://github.com/affaan-m/ECC/blob/main/skills/x-api/SKILL.md) | 品牌与传播 | 接入 X 的发帖、检索和分析接口 | 开发社交平台集成时 |
| [`openclaw-persona-forge`](https://github.com/affaan-m/ECC/blob/main/skills/openclaw-persona-forge/SKILL.md) | 品牌与传播 | 生成 OpenClaw 角色身份、行为边界与头像提示 | 创建个性化 Agent 时 |
| [`frontend-slides`](https://github.com/affaan-m/ECC/blob/main/skills/frontend-slides/SKILL.md) | 演示与影像 | 制作 HTML 幻灯片或转换演示稿 | 需要浏览器演示时 |
| [`ui-demo`](https://github.com/affaan-m/ECC/blob/main/skills/ui-demo/SKILL.md) | 演示与影像 | 用 Playwright 录制界面演示 | 展示产品操作流程时 |
| [`fal-ai-media`](https://github.com/affaan-m/ECC/blob/main/skills/fal-ai-media/SKILL.md) | 演示与影像 | 通过 fal.ai 生成或处理媒体素材 | 创作图像、视频等内容时 |
| [`blender-motion-state-inspection`](https://github.com/affaan-m/ECC/blob/main/skills/blender-motion-state-inspection/SKILL.md) | 演示与影像 | 检查 Blender 骨架、姿态与运动对齐 | 动作重定向后出现偏移时 |
| [`manim-video`](https://github.com/affaan-m/ECC/blob/main/skills/manim-video/SKILL.md) | 演示与影像 | 用 Manim 制作图表与概念动画 | 讲解算法或系统流程时 |
| [`remotion-video-creation`](https://github.com/affaan-m/ECC/blob/main/skills/remotion-video-creation/SKILL.md) | 演示与影像 | 用 React 和 Remotion 编排视频 | 需要程序化渲染镜头时 |
| [`video-editing`](https://github.com/affaan-m/ECC/blob/main/skills/video-editing/SKILL.md) | 演示与影像 | 组织、裁剪和增强实拍素材 | 制作成片时 |
| [`videodb`](https://github.com/affaan-m/ECC/blob/main/skills/videodb/SKILL.md) | 演示与影像 | 用 VideoDB 索引、搜索和编辑音视频 | 需要检索长视频片段时 |
| [`taste`](https://github.com/affaan-m/ECC/blob/main/skills/taste/SKILL.md) | 演示与影像 | 为风格化音乐视频和短片确定创意方向 | 剪辑前选择视觉语言时 |
| [`taste-distillation`](https://github.com/affaan-m/ECC/blob/main/skills/taste-distillation/SKILL.md) | 演示与影像 | 提取参考视频的调色和镜头节奏 | 建立可复用风格包时 |
| [`taste-application`](https://github.com/affaan-m/ECC/blob/main/skills/taste-application/SKILL.md) | 演示与影像 | 按风格包规划镜头、生成并剪辑 | 让新片延续既定风格时 |
| [`tasteforge-video`](https://github.com/affaan-m/ECC/blob/main/skills/tasteforge-video/SKILL.md) | 演示与影像 | 组织多模态素材、偏好访谈与风格包校验 | 管理 TasteForge 视频流程时 |
| [`short-video-distribution`](https://github.com/affaan-m/ECC/blob/main/skills/short-video-distribution/SKILL.md) | 演示与影像 | 检查竖屏视频规格并分发至短视频平台 | 成片准备发布时 |

#### 办公与商业运营

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`google-workspace-ops`](https://github.com/affaan-m/ECC/blob/main/skills/google-workspace-ops/SKILL.md) | 办公 | 协调 Google Workspace 邮件、日历和文件 | 处理跨应用办公任务时 |
| [`email-ops`](https://github.com/affaan-m/ECC/blob/main/skills/email-ops/SKILL.md) | 办公 | 分拣邮箱、拟稿并核实发送记录 | 跟进邮件往来时 |
| [`messages-ops`](https://github.com/affaan-m/ECC/blob/main/skills/messages-ops/SKILL.md) | 办公 | 查看和整理即时消息与私信 | 处理实时沟通时 |
| [`unified-notifications-ops`](https://github.com/affaan-m/ECC/blob/main/skills/unified-notifications-ops/SKILL.md) | 办公 | 汇总 GitHub、Linear 和桌面等通知 | 多渠道提醒分散时 |
| [`counterparty-channel-discipline`](https://github.com/affaan-m/ECC/blob/main/skills/counterparty-channel-discipline/SKILL.md) | 办公 | 按频道限制发言和内部信息披露 | Agent 加入外部共享群聊时 |
| [`operator-approval-loop`](https://github.com/affaan-m/ECC/blob/main/skills/operator-approval-loop/SKILL.md) | 办公 | 对 Agent 拟发消息实施人工审批 | 外发前必须确认最终稿时 |
| [`nutrient-document-processing`](https://github.com/affaan-m/ECC/blob/main/skills/nutrient-document-processing/SKILL.md) | 办公 | 用 Nutrient 转换、提取和处理文档 | 需要 OCR、脱敏或格式转换时 |
| [`esign-field-placement`](https://github.com/affaan-m/ECC/blob/main/skills/esign-field-placement/SKILL.md) | 办公 | 在电子签约页面准确放置签名和日期字段 | 批量准备待签文件时 |
| [`master-agreement-generator`](https://github.com/affaan-m/ECC/blob/main/skills/master-agreement-generator/SKILL.md) | 办公 | 用模板和 JSON 生成主协议审阅稿 | 按交易方角色准备合同草案时 |
| [`visa-doc-translate`](https://github.com/affaan-m/ECC/blob/main/skills/visa-doc-translate/SKILL.md) | 办公 | 把签证证明材料图片翻译成英文 | 整理多种格式的申请附件时 |
| [`lead-intelligence`](https://github.com/affaan-m/ECC/blob/main/skills/lead-intelligence/SKILL.md) | 客户与融资 | 根据公开信号筛选潜在客户并规划联系 | 寻找高匹配度联系人时 |
| [`social-graph-ranker`](https://github.com/affaan-m/ECC/blob/main/skills/social-graph-ranker/SKILL.md) | 客户与融资 | 对社交关系和桥接路径评分 | 寻找引荐渠道或人脉缺口时 |
| [`connections-optimizer`](https://github.com/affaan-m/ECC/blob/main/skills/connections-optimizer/SKILL.md) | 客户与融资 | 提出联系人整理、关注和沟通建议 | 维护 X 与 LinkedIn 关系网时 |
| [`investor-materials`](https://github.com/affaan-m/ECC/blob/main/skills/investor-materials/SKILL.md) | 客户与融资 | 整理融资演示、摘要与支持材料 | 准备向投资人介绍项目时 |
| [`investor-outreach`](https://github.com/affaan-m/ECC/blob/main/skills/investor-outreach/SKILL.md) | 客户与融资 | 拟定个性化投资人联络与跟进内容 | 开展融资沟通时 |
| [`customer-billing-ops`](https://github.com/affaan-m/ECC/blob/main/skills/customer-billing-ops/SKILL.md) | 客户与融资 | 核查订阅、退款和客户账单状态 | 处理个人客户的计费问题时 |
| [`finance-billing-ops`](https://github.com/affaan-m/ECC/blob/main/skills/finance-billing-ops/SKILL.md) | 客户与融资 | 核对收入、定价、团队账单和计费模型 | 解释业务层面的财务差异时 |

#### 行业应用

| SKILL | 类型 | 作用 | 何时使用 |
| --- | --- | --- | --- |
| [`carrier-relationship-management`](https://github.com/affaan-m/ECC/blob/main/skills/carrier-relationship-management/SKILL.md) | 供应链 | 管理承运商表现与合作关系 | 评估物流服务商时 |
| [`customs-trade-compliance`](https://github.com/affaan-m/ECC/blob/main/skills/customs-trade-compliance/SKILL.md) | 供应链 | 整理报关和贸易合规资料 | 核查跨境运输文件时 |
| [`energy-procurement`](https://github.com/affaan-m/ECC/blob/main/skills/energy-procurement/SKILL.md) | 供应链 | 分析能源采购需求和供应方案 | 评估能源合同选项时 |
| [`inventory-demand-planning`](https://github.com/affaan-m/ECC/blob/main/skills/inventory-demand-planning/SKILL.md) | 供应链 | 结合需求预测安排库存和补货 | 平衡缺货与积压风险时 |
| [`logistics-exception-management`](https://github.com/affaan-m/ECC/blob/main/skills/logistics-exception-management/SKILL.md) | 供应链 | 跟踪运输异常、处置与升级 | 货物延迟或交付受阻时 |
| [`production-scheduling`](https://github.com/affaan-m/ECC/blob/main/skills/production-scheduling/SKILL.md) | 供应链 | 安排生产顺序、换线和产能 | 解决排程瓶颈时 |
| [`quality-nonconformance`](https://github.com/affaan-m/ECC/blob/main/skills/quality-nonconformance/SKILL.md) | 供应链 | 记录质量不符合项并追踪纠正措施 | 出现生产质量偏差时 |
| [`returns-reverse-logistics`](https://github.com/affaan-m/ECC/blob/main/skills/returns-reverse-logistics/SKILL.md) | 供应链 | 管理退货、回收和后续处置 | 处理逆向物流时 |
| [`healthcare-cdss-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/healthcare-cdss-patterns/SKILL.md) | 医疗软件 | 组织临床决策支持系统的校验与提示 | 设计医疗软件规则模块时 |
| [`healthcare-emr-patterns`](https://github.com/affaan-m/ECC/blob/main/skills/healthcare-emr-patterns/SKILL.md) | 医疗软件 | 组织电子病历、就诊和处方工作流 | 开发 EMR 或 EHR 系统时 |
| [`healthcare-eval-harness`](https://github.com/affaan-m/ECC/blob/main/skills/healthcare-eval-harness/SKILL.md) | 医疗软件 | 评测医疗应用的安全性与规则准确度 | 部署医疗应用前 |
| [`healthcare-phi-compliance`](https://github.com/affaan-m/ECC/blob/main/skills/healthcare-phi-compliance/SKILL.md) | 医疗软件 | 分类并保护健康信息与个人信息 | 设计医疗数据处理流程时 |
| [`hipaa-compliance`](https://github.com/affaan-m/ECC/blob/main/skills/hipaa-compliance/SKILL.md) | 医疗软件 | 汇总 HIPAA 相关隐私和安全检查 | 项目有明确的 HIPAA 审查需求时 |
| [`defi-amm-security`](https://github.com/affaan-m/ECC/blob/main/skills/defi-amm-security/SKILL.md) | 金融与链上应用 | 梳理自动做市合约与资金池的安全检查项 | 评审兑换与流动性逻辑时 |
| [`evm-token-decimals`](https://github.com/affaan-m/ECC/blob/main/skills/evm-token-decimals/SKILL.md) | 金融与链上应用 | 规范代币精度和金额单位转换 | 处理不同小数位的链上资产时 |
| [`nodejs-keccak256`](https://github.com/affaan-m/ECC/blob/main/skills/nodejs-keccak256/SKILL.md) | 金融与链上应用 | 区分 Node.js 中的 SHA3 与以太坊 Keccak 接口 | 验证哈希计算兼容性时 |
| [`llm-trading-agent-security`](https://github.com/affaan-m/ECC/blob/main/skills/llm-trading-agent-security/SKILL.md) | 金融与链上应用 | 检查交易 Agent 的授权、支出限制与输入防护 | 接入钱包或交易权限前 |
| [`ito-baskets`](https://github.com/affaan-m/ECC/blob/main/skills/ito-baskets/SKILL.md) | 金融与链上应用 | 只读查询 Itô 组合目录与预测市场数据 | 对照已有研究资料时 |
| [`prediction-market-oracle-research`](https://github.com/affaan-m/ECC/blob/main/skills/prediction-market-oracle-research/SKILL.md) | 金融与链上应用 | 评估预测市场作为数据源的适用性 | 产品需要外部事件信号时 |
| [`prediction-market-risk-review`](https://github.com/affaan-m/ECC/blob/main/skills/prediction-market-risk-review/SKILL.md) | 金融与链上应用 | 审查预测市场数据质量、隐私与执行风险 | 接入市场数据或自动化流程前 |
