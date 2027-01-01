# 智能体环境搭建

## 浏览器控制

### 暴露CDP端口

```text
# 在页面上开启端口
chrome://inspect/#remote-debugging
```

### WSL连接Playwright插件

- 镜像网络
```bash
export PLAYWRIGHT_MCP_EXTENSION_TOKEN="宿主机插件 token"
playwright-cli -s=host attach --cdp="extension://chrome/Default?executablePath=/mnt/c/Program%20Files/Google/Chrome/Application/chrome.exe"
```

### 跨设备连接Playwright插件

- 暴露插件端口

```powershell
$env:PLAYWRIGHT_MCP_EXTENSION_TOKEN="插件 token"
playwright-cli.cmd -s=srv attach --extension=chrome
playwright-cli.cmd -s=srv run-code "async page => { const b = page.context().browser(); await b.unbind(); return (await b.bind('remote', { host: '192.168.0.103', port: 8931 })).endpoint; }"
```

- 控制

```bash
# 连接
playwright-cli -s=remote attach --endpoint=ws://192.168.0.103:8931/随机字符

# 操作
playwright-cli -s=remote tab-new https://example.com   # 新开标签页
playwright-cli -s=remote goto https://example.com      # 当前标签页跳转
playwright-cli -s=remote snapshot                      # 查看元素编号
playwright-cli -s=remote click e6                      # 点击
playwright-cli -s=remote fill e8 "内容"                # 填写
playwright-cli -s=remote screenshot                    # 截图
playwright-cli -s=remote tab-list                      # 列出标签页

# 断开（不影响对方的服务）
playwright-cli -s=remote detach
```

- 停止服务

```powershell
playwright-cli.cmd -s=srv detach
```