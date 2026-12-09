# 代码图谱（codegraph）

仓库中有 [CodeGraph](https://github.com/colbymchenry/codegraph) 索引（`.codegraph/` 目录）时，优先用 `codegraph` 命令行定位代码、追踪调用关系，减少逐个文件搜索和阅读。直接在 shell 中执行，不需要注册 MCP 服务，也不需要安装扩展。

## 检测

1. 在仓库根目录查找 `.codegraph/`。单一仓库存放多个项目时，也要检查与需求相关的子项目目录。
2. 用 `command -v codegraph` 确认命令可用。不可用时不使用代码图谱，按常规方式调查，**不要自行安装**。
3. 运行 `codegraph status <项目路径>`。出现以下情况时，视为**索引可能过期**：
   - 输出提示索引早于当前引擎版本，或存在未同步的变更；
   - 索引没有覆盖与需求相关的语言或目录。

索引不存在时，**不要创建或重建**，建立索引是用户的决定。索引可能过期时可以继续使用，但所有结果只作为线索，并在总结中提示用户可自行运行 `codegraph index`。

命令默认使用当前目录或其上级中最近的索引。不在项目目录下执行，或存在多个子项目索引时，用 `[path]` 参数或 `-p <项目路径>` 显式指定。

## 命令

- **允许（只读）**：`status`、`explore`、`query`、`context`、`node`、`files`、`callers`、`callees`、`impact`、`implementations`、`affected`、`cycles`。
- **禁止**：`init`、`uninit`、`index`、`sync`、`unlock`、`install`、`uninstall`、`upgrade`、`daemon`、`telemetry`、`ui`。

| 用途 | 命令 |
| --- | --- |
| 用问题或业务术语一次拿到相关符号源码和调用路径 | `codegraph explore "<问题或术语>"` |
| 按名称查符号位置 | `codegraph query <名称> --limit 20` |
| 了解目录结构 | `codegraph files --max-depth 3` |
| 查符号源码及调用方 | `codegraph node <符号>` |
| 查谁调用了它、它调用了谁 | `codegraph callers <符号>`、`codegraph callees <符号>` |
| 查接口或基类的已有实现 | `codegraph implementations <符号>` |
| 观察影响范围 | `codegraph impact <符号> --depth 2` |
| 查循环依赖 | `codegraph cycles` |
| 查与文件关联的测试 | `codegraph affected <文件...>` |

- 符号重名时用 `--file <路径>` 限定；结果过多时用 `--limit`、`--max-files` 收窄；需要筛选时加 `--json`。
- 不确定参数时先运行 `codegraph <子命令> --help`，不要猜。
- `impact` 的结果是对耦合关系的观察，不是要修改的文件清单。
- 影响结论的命令，记入 `discovery.md` 的“证据”。

## 局限

代码图谱是静态分析，可能漏掉：反射、动态分派、依赖注入；通过字符串或配置注册的路由、事件、任务；跨语言、跨服务的调用；生成代码和未索引的文件。因此：

- 图谱只用来**加速定位**。写入文档的 FACT，必须打开实际文件核对，证据引用实际文件的 `路径:行号`。
- “图谱中没有调用方”不等于“没有调用方”，要用 `rg` 搜索符号名或相关字符串补充确认；仍无法确认时，记为 INFERENCE 或 UNKNOWN。
- 图谱结果与实际文件不一致时，以实际文件为准，并视为索引可能过期。
