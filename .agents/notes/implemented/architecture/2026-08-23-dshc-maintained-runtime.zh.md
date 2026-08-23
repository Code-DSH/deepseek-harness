# Agent Note：Code-DSH 维护版运行时来源

Status: implemented

[English](2026-08-23-dshc-maintained-runtime.md) | 中文

## Problem

DeepSeek Harness Code 过去消费官方 `0.1.1-rc.2` npm 包，并在桌面仓库携带四个生成产物补丁。这些补丁分别修复 Windows 插件参数 quoting、为持久 Bash 设置低碰撞 prompt、提供四个产品 preset 文案，以及预留 macOS 交通灯 inset。所有权由此被拆开：桌面行为依赖的补丁既不在 Harness 源码中表达，也不由 Harness 源码测试覆盖，升级官方包并不安全。

## Decision

Code-DSH 将本仓库维护为 DeepSeek Harness Code 消费的完整 Harness 源码。维护版 family 版本为 `0.1.1-rc.2.code.1`，基于上游 commit `b150a551b8d465e31e418e1b2eaf5e79bbb7d28e`。它保留 `@deepseek-ai/*` 包名、exports、插件 CLI、profile 协议与共享 DSH home。DeepSeek Harness Code 将本仓库固定为 Git submodule，并使用现有 `build:official`、`release:pack --family dsh` 与 `release:verify-packed-install` 接口在本地构建完整 package family；该版本不作为 DeepSeek 官方 npm 版本发布。

release process 在 Windows 上通过 pnpm 与 npm 的 JavaScript entry point 驱动它们。这样无需启用 command shell、也不会丢失参数边界，同时让现有 release 接口在 Node 加固 `.cmd` spawn 后仍可使用。

四项桌面自有行为现在位于各自源码边界：CLI 在调用 `pnpm` 前 quote Windows shell 参数；terminal-bash 使用 `__DSH_PERSISTENT_BASH_PROMPT__`；ui-agent-preset 提供现有 `anchored-standard`、`cordis-with-products`、`router-spec` 与 `router-standard` 产品文案；ui-sidebar 只在 document 声明 macOS 桌面平台时应用展开 `46px`、折叠 `58px` 的顶部 padding。

## Alternatives considered

- **继续在桌面仓库保留 pnpm patch**——否决：生成产物仍是行为事实来源，每次升级官方包都必须手工 rebase 四个独立 patch。
- **发布重命名的 `dsh-code` 包**——否决：这会建立一套平行的包与协议身份，却没有改善源码所有权。
- **把维护版 family 发布到官方 npm namespace**——否决：Code-DSH 是社区发行版，不应把自己的构建表现为 DeepSeek 官方版本。
- **只 fork 四个受影响的包**——否决：workspace 包构成统一版本的 release family，官方/维护版混装会让 provenance 与兼容性变得含糊。

## Consequences

- 桌面仓库只消费一个 commit 和一套完整维护版 package family，不再需要 Harness patch，也不再允许 Harness 包回落 registry。
- 上游升级变成本仓库内显式的源码 merge；四项维护行为及其源码测试在 merge 时一并审查与解决。
- 包消费者仍看到上游名称与协议，provenance 则由 `.code.1` 版本、固定 Git commit 和桌面 runtime manifest 表达。
- 四项改动有意保持产品专用，继续作为小型源码差异维护，不新建通用扩展 API。
- Windows 构建可以使用与 Unix host 相同的 release 命令完成 family pack 与验证。
