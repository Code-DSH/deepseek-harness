# Agent Note: 非致命 MCP 启动在后台运行

Status: implemented

[English](2026-08-25-nonfatal-mcp-startup-background.md) | 中文

## 问题

`failOnStartupError: false` 虽然允许首次 MCP 连接失败，却仍会在插件激活前等待完整的连接与工具发现尝试。远程传输半开或工具列表 cursor 长时间无响应时，本来彼此独立的应用组件（包括 Web listener）也会在无法确定时长的区间内无法激活。

## 决策

非致命 MCP client 实例会启动受监督连接、注册 disposer，并且不等待 `connection.ready` 就完成激活。发现成功后仍由同一套 generation transaction 发布工具；运行期失败继续由重连 supervisor 负责处理和记录。后台 readiness promise 只为意外的实现级失败安装 rejection handler，因此不会产生未处理的进程 rejection。

`failOnStartupError: true` 保留严格启动顺序：插件激活会等待首次连接与工具同步，在返回前发布工具，并在该次尝试失败时携带初始 cause 拒绝激活。

## 验证

apply 生命周期测试会保持模拟首次连接处于未完成状态，证明非致命实例可以完成激活且不会提前注册工具，随后在释放连接后观察到工具。既有严格生命周期与首次失败测试继续证明阻塞式发布和回滚。package build 与类型检查覆盖发布入口。

## 曾考虑的替代方案

**始终等待首次尝试，但增加更短 timeout**：否决，因为默认配置已经声明 server 不可用属于非致命情况，仍要求包含它的应用在激活路径上等待网络，会与该选择矛盾。未来的连接 timeout 对严格启动和 teardown 仍有价值。

**在每个应用 composition 中禁用远程 MCP 行**：否决将其作为通用修复，因为每份 composition 都必须记住这个绕行方案，本地或快速 server 也会失去后台发现能力。应用仍可把禁用单个 server 作为部署选择。

**激活后再启动第二条连接**：否决，因为既有受监督连接已经负责 generation、重连、日志和资源释放。复制这套生命周期会引入竞态与 orphan 风险。

## 后果

默认 MCP 工具可能在包含它的应用 ready 后才出现，因此首次模型请求可能暂时不含仍在发现中的 server 工具。该取舍用首次工具立即可用性换取有界的应用启动；要求初始 generation 的部署需要显式选择严格模式。资源释放仍会等待进行中的连接工作完全静止，重连行为不变。
