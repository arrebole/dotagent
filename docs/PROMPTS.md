## 1. Simplification (代码简化)

"Now do a pass through this diff and look for any simplification opportunities (result in net less code). We want to avoid overdefensive validations that are already asserted ahead of time or result in acceptable errors downstream. We want to avoid overly generalized functions or small one-time-use helpers. We want to avoid tests that are redundant or not valuable enough. There may be none. If so, just say so."‌

• 中文大意：现在遍历这段代码差异（diff），寻找任何可以简化的机会（结果是净减少代码量）。我们要避免过度防御性的验证（那些已经提前断言或导致下游可接受错误的验证）。我们要避免过度泛化的函数或只用一次的小型辅助函数。我们要避免冗余或价值不高的测试。可能没有可简化的地方，如果没有，就直接说没有。