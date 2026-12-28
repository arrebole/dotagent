## 意图识别类

### 帮助AI理解你的目标是什么

**@Lauren Tan**

> 用你自己的话复述你认为我的目标是什么、我要解决的问题是什么

你不知道你的语言传递给AI之后，它理解的有没有偏差，那就询问它。 让 agent 用自己的话复述它认为你的目标是什么、你要解决的问题是什么。

## 简化代码类

### Simplification (代码简化)

**@Mitchell Hashimoto**

> Now do a pass through this diff and look for any simplification opportunities (result in net less code). We want to avoid overdefensive validations that are already asserted ahead of time or result in acceptable errors downstream. We want to avoid overly generalized functions or small one-time-use helpers. We want to avoid tests that are redundant or not valuable enough. There may be none. If so, just say so.

中文大意：现在遍历这段代码差异（diff），寻找任何可以简化的机会（结果是净减少代码量）。我们要避免过度防御性的验证（那些已经提前断言或导致下游可接受错误的验证）。我们要避免过度泛化的函数或只用一次的小型辅助函数。我们要避免冗余或价值不高的测试。可能没有可简化的地方，如果没有，就直接说没有。


## 文档编写类

### API (API与文档编写)

**@Mitchell Hashimoto**

> Let's do an API and documentation pass (inline) on all of this diff. Make sure it's documented in idiomatic fashion, as if this were going to be released as public developer documentation. We want high quality, readable, well explained, not complicated documentation. Avoid emdashes, overuse of semicolons, jargon, etc. We also want to make sure any new/changed variable, function, class, etc. names are idiomatic Go.

中文大意：对所有的代码差异进行一次 API 和文档的检查。确保以地道（idiomatic）的方式编写文档，就像要作为公开的开发者文档发布一样。我们要高质量、可读性强、解释清楚、不复杂的文档。避免使用破折号、过度使用分号、行话等。我们还要确保任何新增/修改的变量、函数、类等命名都是地道的 Go 语言 风格。


## 任务交接类

### Handoffs (任务交接 - 图中高亮部分)

**@Mitchell Hashimoto**

> This plan sounds good. Make me a handoff prompt for another highly capable, trusted agent to work on as a markdown artifact. I'll copy and paste it myself. Don't be overly defensive, trust the agent.

中文大意：这个计划听起来不错。给我做一个交接提示词（handoff prompt），交给另一个能力很强、值得信任的智能体去执行，并以 Markdown 格式输出。我自己会去复制粘贴。不要过度防御，相信那个智能体。


## 提交代码类

### Incremental commits (增量提交)

**@Mitchell Hashimoto**

> Break this work down into incremental commits on top of each other. We don't want anything too small, but we don't want one mega commit either. We want to prioritize each commit shipping incremental work that is reviewable.

中文大意：将这项工作拆解成互相叠加的增量提交（commit）。我们不想要太碎的提交，但也不想要一个巨型提交（mega commit）。我们要优先考虑每次提交都交付了可审查（reviewable）的增量工作。
