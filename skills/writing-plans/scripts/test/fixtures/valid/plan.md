# 实施计划：订单取消

## 任务

### T1 — 添加 Cancelled 状态

#### 文件与符号

| 动作 | 路径 | 符号 | 允许项 |
| --- | --- | --- | --- |
| 修改 | `src/order/state.go` | `Order.Status` | `src/order/state.go` |

### T2 — 接入服务层

#### 文件与符号

| 动作 | 路径 | 符号 | 允许项 |
| --- | --- | --- | --- |
| 修改 | `src/order/service.go` | `OrderService.Cancel` | `src/order/service.go` |
| 新增 | `src/order/errors.go` | `ErrOrderAlreadyCancelled` | `src/order/errors.go` |
| 测试 | `tests/order/cancel_test.go` | `TestCancel` | `tests/order/**` |

## 状态

READY
