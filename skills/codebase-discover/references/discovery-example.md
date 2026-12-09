# discovery.md 示例

本示例只演示格式和粒度。不要照抄其中的结论、未知项或状态，也不要假设被调查的仓库有类似结构；每个结论都要在实际仓库中重新查证。

## 输入的需求（节选）

- R1：会员积分自获得之日起 12 个月后过期。
- R2：积分过期前 7 天，给会员发站内信提醒。
- AC1（验证 R1）：13 个月前获得的积分不计入可用余额。
- A1：积分按每笔获得记录分别计算过期时间。不成立时影响 R1。
- A2：站内信已有发送能力，并支持定时发送。不成立时影响 R2。
- D1：本次只用站内信提醒，不发短信。

## 产出

```markdown
# 调查：积分过期

## 范围

- 需求：requirement.md 状态 READY
- 提交：a1b2c3d（工作区干净）
- 代码图谱：未使用
- 子代理：未使用
- 已分配的最大未知项编号：U2
- 调查了：积分获得与余额计算、积分流水存储、站内信发送、定时任务框架，因为 R1、R2、A1、A2 依赖这几处。
- 未调查：积分兑换商城，需求未涉及。

## 当前行为

- [FACT] 每次获得积分写入一条 points_ledger 流水，记录金额和创建时间，没有过期时间字段。证据：src/points/ledger.ts:10-28（LedgerEntry）
- [FACT] 可用余额是该会员全部流水金额之和，不区分获得时间。证据：src/points/PointsService.ts:40-52（PointsService.balance）
- [INFERENCE] 仓库中没有任何积分过期逻辑。理由：在 src、test 中用 `rg -n -i "expire|过期"` 只命中优惠券模块。
- [FACT] 站内信只支持立即发送。证据：src/notify/Inbox.ts:15-30（Inbox.send）

## 当前流程

下单奖励积分：OrderPaidHandler（src/order/handlers.ts:22）→ PointsService.add（src/points/PointsService.ts:20-35）→ LedgerRepo.insert（src/points/ledger.ts:40）→ [INFERENCE] 个人中心读取余额（理由：前端不在本仓库中，只看到 GET /points/balance 路由 src/api/points.ts:8）

## 需求对照

| 需求 | 相关代码 | 当前情况 | 分类 |
| --- | --- | --- | --- |
| R1 | src/points/ledger.ts:10-28、src/points/PointsService.ts:40-52 | 不支持：流水没有过期时间，余额包含全部历史积分。→ U1 | FACT |
| R2 | src/notify/Inbox.ts:15-30 | 部分支持：能发站内信，但不能定时发送；没有发现到期前查询积分的逻辑。理由：同“当前行为”中的搜索。→ U2 | INFERENCE |
| AC1 | src/points/PointsService.ts:40-52 | 不支持：余额计算不看获得时间。→ U1 | FACT |
| D1 | src/notify/Inbox.ts:15-30 | 不冲突：站内信是现有渠道 | FACT |

## 假设验证

- A1：[FACT] 已证实：每笔获得都是独立流水，带创建时间，可以按笔区分。证据：src/points/ledger.ts:10-28
- A2：[FACT] “已有发送能力”已证实；[FACT] “支持定时发送”已推翻：Inbox.send 只能立即发送。证据：src/notify/Inbox.ts:15-30

## 相关组件

### 直接

- PointsService（src/points/PointsService.ts）：负责积分获得和余额计算。
- points_ledger 流水（src/points/ledger.ts）：保存每笔积分的金额和创建时间。

### 相关

- Inbox（src/notify/Inbox.ts）：发送站内信，被订单、客服等多个模块调用。

### 上下文

- CronRegistry（src/jobs/registry.ts）：注册定时任务，当前有对账和清理日志两个任务。

## 现有模式

- 定时任务在 CronRegistry 中以名称和 cron 表达式注册。证据：src/jobs/registry.ts:5-20

## 测试

### 已有覆盖

- test/points/PointsService.test.ts › balance 汇总多笔流水：覆盖余额计算。

### 覆盖缺口

- 站内信发送没有测试。

## 外部依赖

- PostgreSQL：存储 points_ledger。证据：src/db/schema.sql:30-38

## 潜在变更边界

- [FACT] PointsService.balance 被个人中心接口和兑换校验两处调用，余额口径的变化会同时影响两者。证据：src/api/points.ts:8-12、src/mall/redeem.ts:30
- [FACT] 积分余额由流水实时汇总，没有单独的余额表。证据：src/points/PointsService.ts:40-52

## 未知项

- U1（需求歧义，阻塞）：部分积分已用于兑换时，过期从哪一笔扣减（先获得的先用，还是其他规则）。原因：需求未说明，当前兑换只扣总额，不关联具体流水（src/mall/redeem.ts:30-45）。影响 R1、AC1。
- U2（架构不确定性，不阻塞）：到期提醒由哪个机制触发。原因：现有站内信不支持定时，仓库中已有定时任务框架。影响 R2。

## 证据

- src/points/PointsService.ts、src/points/ledger.ts、src/notify/Inbox.ts、src/jobs/registry.ts、src/mall/redeem.ts、src/db/schema.sql
- `rg -n -i "expire|过期" src test`：只命中 src/coupon/
- `npm test -- points`：4 个用例通过

## 状态

NEEDS_CLARIFICATION
```

## 要点

- R、AC、D、A 逐条对照，一条都不漏；当前不支持的需求同样要写一行；被未知项影响的行引用了 U 编号。
- A2 的两个部分结论不同，分开写。
- 当前流程中，看不到代码的那一步标了 INFERENCE。
- R1 的“流水没有过期时间字段”是打开 LedgerEntry 定义看到的，所以是 FACT；“仓库中没有过期逻辑”靠搜索得出，所以是 INFERENCE。
- U1 只有用户能回答，不回答就无法确定余额口径，所以是阻塞的需求歧义。U2 现状已查清，只是要在架构阶段做选择，所以不阻塞。
- 潜在变更边界只描述调用和数据关系，没有写“增加过期字段”之类的方案。

## 反例

| 错误写法 | 问题 | 正确做法 |
| --- | --- | --- |
| [FACT] 系统支持定时消息。（依据是 README） | 文档说法未经代码核对 | 核对代码；不一致时以代码为准，并记下不一致 |
| [FACT] 只有 PointsService 修改积分。 | 搜不到不等于不存在 | 写成 INFERENCE，说明搜索范围和方式 |
| 建议给流水表增加 expires_at 字段。 | 设计方案 | 只写“流水没有过期时间字段” |
| 需要修改 PointsService 和 Inbox。 | 文件修改清单 | 写调用关系和耦合 |
| 需求对照只列了 R1。 | 遗漏条目 | 每条 R、AC 各占一行 |
| U3（阻塞）：PointsService 代码可读性差。 | 与需求无关的问题 | 忽略 |
| U4（架构不确定性，阻塞）：用哪种定时机制。 | 架构阶段能自己决定的，不阻塞 | 标为不阻塞 |
| 写出数据库连接串中的密码。 | 泄露敏感值 | 只写配置项名称和位置 |
