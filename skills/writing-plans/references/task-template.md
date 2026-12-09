# 任务块模板

`plan.md` 中每个任务都是一段自包含的 Markdown。它是 `subagent-driven-development` 派发子代理时注入的主要内容，因此**必须能让一个没有本会话上下文的实施者直接动手**。

约束：

- 小标题文字固定，不得增删或改名；行文可以增减。
- 不适用的小节写 `不适用`，并附一句理由；不要省略小节。
- 代码只写到消除歧义为止：签名、类型、错误名、断言值、期望输出。**不写完整函数体**。
- 每个具体路径都必须能在该任务的 `allowed` 中找到覆盖它的允许项。

---

```markdown
### T1 — <标题>

**批次** B1
**目标** <一句话：这个任务完成后，系统多了什么能力>
**追溯** R1、AC2、AD1、INV1
**依赖** <前置任务编号，或"无">

#### 文件与符号

| 动作 | 路径 | 符号 | 允许项 |
| --- | --- | --- | --- |
| 修改 | src/order/service.go | `OrderService.Cancel` | `src/order/service.go` |
| 新增 | src/order/errors.go | `ErrOrderAlreadyCancelled` | `src/order/**` |
| 测试 | tests/order/cancel_test.go | `CancelSuite` | `tests/order/cancel_test.go` |

动作只能是 `修改`、`新增`、`删除`、`测试`、`生成`。`生成` 的文件由命令产出，不手工编辑。

#### Consumes

<!-- 本任务会调用或依赖的、由前置任务产出的命名与签名；没有写"无" -->

- `Order.Cancel() error`（来自 T1）

#### Produces

<!-- 后续任务可以依赖的命名与签名。下一个实施者只看到自己那个任务，
     这个块是他了解邻居命名的唯一来源。没有写"无" -->

- `OrderService.Cancel(ctx context.Context, id OrderID) error`
- `var ErrOrderAlreadyCancelled = errors.New("order already cancelled")`

#### 现有实现

<!-- 相关代码当前如何工作，附证据：src/order/service.go:120-145（OrderService.Cancel） -->

#### 控制流

<!-- 校验 → 鉴权 → 状态转换 → 持久化 → 事件；标明事务边界 -->

#### 数据模型

<!-- 结构体 / 字段 / 枚举 / 状态机 / schema 的前后对比；兼容性；不适用写"不适用" -->

#### 错误处理

<!-- 错误来源 → 传播路径 → 在哪一层映射成什么；遵循仓库现有约定并附证据 -->

#### 并发 / 事务

<!-- 事务边界、锁、幂等、重试、顺序保证；不相关写"已考虑，不适用"加理由 -->

#### 复用的现有模式

<!-- 仓库中已有的服务 / 仓储 / 错误类型 / 测试夹具等，附证据位置 -->

#### 步骤

- [ ] 1. 写失败测试：`tests/order/cancel_test.go::TestCancelAlreadyCancelled`
      断言：`err` 匹配 `ErrOrderAlreadyCancelled`
- [ ] 2. 运行 `<test command>`，确认以预期原因失败
      期望：FAIL，`ErrOrderAlreadyCancelled undefined`
- [ ] 3. 在 `src/order/errors.go` 定义 `ErrOrderAlreadyCancelled`
- [ ] 4. 在 `src/order/service.go` 实现 `OrderService.Cancel(ctx, id) error`
- [ ] 5. 运行 `<test command>`，确认通过
      期望：PASS
- [ ] 6. commit：`feat(order): cancel order`

#### 验证

| 命令 | 期望结果 | 分类 |
| --- | --- | --- |
| `go test ./tests/order/...` | PASS | FACT |
| `go vet ./...` | 无输出 | FACT |

分类：`FACT` 表示命令已在仓库中核实存在；`UNKNOWN` 表示无法核实，实施者需自行确认。

#### 风险

<!-- 本任务特有的实施风险与缓解方式；没有写"无" -->

#### 适用停止条件

<!-- 引用全局停止条件的编号，例如 S1、S2；这些是该任务最可能遇到的 -->

- S1、S3
```

---

## 步骤的写法

- 一步一个动作，一步一个可检验的结果。不要写"实现取消功能"。
- 顺序固定为：写测试 → 跑失败 → 实现 → 跑通过 → commit。任务确实没有测试可写时（如纯配置、文档），用替代验证命令并说明理由。
- 实现步骤只写签名、所在文件和规格固定的取值，函数体由实施者写。只有算法无法从签名和测试推导时，才给代码块。
- 验证步骤必须写命令和"什么输出算通过"。
- 每个任务恰好以一次 commit 结束。commit message 使用仓库现有风格；无法判断时用 `type(scope): 描述`。

## 尺寸约束

- 一个任务块的正文（不含步骤中的代码块）建议不超过 60 行。超过说明任务切得太大，回到任务拆分步骤。
- 一个任务最多一次 commit、一组验证命令。需要两次 commit 才能表达清楚的，就是两个任务。
